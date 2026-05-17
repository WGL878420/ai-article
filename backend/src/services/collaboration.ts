import { Server as HttpServer, IncomingMessage } from 'http'
import { WebSocketServer, WebSocket } from 'ws'
import * as Y from 'yjs'
import * as syncProtocol from 'y-protocols/sync'
import * as awarenessProtocol from 'y-protocols/awareness'
import * as encoding from 'lib0/encoding'
import * as decoding from 'lib0/decoding'

import { CollaborativeDocument } from '../models/CollaborativeDocument'

const CALLBACK_DEBOUNCE_MS = 2000

interface DocRoom {
  doc: Y.Doc
  awareness: awarenessProtocol.Awareness
  connections: Map<WebSocket, boolean>
}

const rooms = new Map<string, DocRoom>()
const persistTimers = new Map<string, NodeJS.Timeout>()

function getRoom(name: string): DocRoom {
  let room = rooms.get(name)
  if (!room) {
    const doc = new Y.Doc()
    const awareness = new awarenessProtocol.Awareness(doc)
    awareness.setLocalState(null)

    doc.on('update', (update: Uint8Array, origin: any) => {
      const roomEntry = rooms.get(name)
      if (!roomEntry) return

      // Broadcast sync update to all connections except origin
      const encoder = encoding.createEncoder()
      encoding.writeVarUint(encoder, syncProtocol.messageYjsUpdate)
      syncProtocol.writeUpdate(encoder, update)
      const message = encoding.toUint8Array(encoder)

      roomEntry.connections.forEach((_, conn) => {
        if (conn !== origin && conn.readyState === WebSocket.OPEN) {
          conn.send(Buffer.from(message))
        }
      })

      schedulePersist(name, doc)
    })

    awareness.on('update', ({ added, updated, removed }: any, origin: any) => {
      const roomEntry = rooms.get(name)
      if (!roomEntry) return

      const changedClients = added.concat(updated).concat(removed)
      const awUpdate = awarenessProtocol.encodeAwarenessUpdate(awareness, changedClients)
      if (!awUpdate || awUpdate.length === 0) return

      const encoder = encoding.createEncoder()
      encoding.writeVarUint(encoder, 1)
      encoding.writeVarUint8Array(encoder, awUpdate)
      const message = encoding.toUint8Array(encoder)

      roomEntry.connections.forEach((_, conn) => {
        if (conn !== origin && conn.readyState === WebSocket.OPEN) {
          conn.send(Buffer.from(message))
        }
      })
    })

    room = { doc, awareness, connections: new Map() }
    rooms.set(name, room)
  }
  return room
}

function schedulePersist(name: string, doc: Y.Doc) {
  if (persistTimers.has(name)) {
    clearTimeout(persistTimers.get(name)!)
  }
  persistTimers.set(name, setTimeout(async () => {
    persistTimers.delete(name)
    const docId = Number(name)
    if (isNaN(docId)) return
    try {
      await CollaborativeDocument.update(
        { yjs_state: Buffer.from(Y.encodeStateAsUpdate(doc)), updatedAt: new Date() as any },
        { where: { id: docId } }
      )
    } catch (err) {
      console.error('[Collab] Persist error:', err)
    }
  }, CALLBACK_DEBOUNCE_MS))
}

async function loadFromDB(name: string, doc: Y.Doc) {
  const docId = Number(name)
  if (isNaN(docId)) return
  try {
    const dbDoc = await CollaborativeDocument.findByPk(docId)
    if (dbDoc?.yjs_state) {
      Y.applyUpdate(doc, new Uint8Array(dbDoc.yjs_state))
    }
  } catch (err) {
    console.error('[Collab] Load error:', err)
  }
}

export function createCollaborationServer(httpServer: HttpServer) {
  const wss = new WebSocketServer({ noServer: true })

  httpServer.on('upgrade', (request: IncomingMessage, socket, head) => {
    const url = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`)
    if (url.pathname !== '/collaboration') return

    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit('connection', ws, request)
    })
  })

  wss.on('connection', async (ws: WebSocket, request: IncomingMessage) => {
    const url = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`)
    const docName = url.searchParams.get('doc') || 'default'

    const room = getRoom(docName)
    room.connections.set(ws, false)

    // Load existing state from DB on first connection to this room
    await loadFromDB(docName, room.doc)

    // Send sync step 1
    {
      const encoder = encoding.createEncoder()
      encoding.writeVarUint(encoder, syncProtocol.messageYjsSyncStep1)
      syncProtocol.writeSyncStep1(encoder, room.doc)
      ws.send(Buffer.from(encoding.toUint8Array(encoder)))
    }

    // Send awareness states to the new client
    if (room.awareness.getStates().size > 0) {
      const awStates = awarenessProtocol.encodeAwarenessUpdate(
        room.awareness,
        Array.from(room.awareness.getStates().keys())
      )
      if (awStates && awStates.length > 0) {
        const encoder = encoding.createEncoder()
        encoding.writeVarUint(encoder, 1)
        encoding.writeVarUint8Array(encoder, awStates)
        ws.send(Buffer.from(encoding.toUint8Array(encoder)))
      }
    }

    let pingInterval: NodeJS.Timeout | undefined
    ws.on('message', (data: Buffer) => {
      try {
        const arr = new Uint8Array(data)
        const decoder = decoding.createDecoder(arr)
        const encoder = encoding.createEncoder()
        const messageType = decoding.readVarUint(decoder)

        switch (messageType) {
          case syncProtocol.messageYjsSyncStep1:
            syncProtocol.readSyncStep1(decoder, encoder, room.doc)
            encoding.writeVarUint(encoder, syncProtocol.messageYjsSyncStep2)
            syncProtocol.writeSyncStep2(encoder, room.doc)
            ws.send(Buffer.from(encoding.toUint8Array(encoder)))
            break

          case syncProtocol.messageYjsSyncStep2:
            try {
              syncProtocol.readSyncStep2(decoder, room.doc, ws)
            } catch (e: any) {
              // Client may send updates referencing unknown structs — ignore and resync
              const encoder = encoding.createEncoder()
              encoding.writeVarUint(encoder, syncProtocol.messageYjsSyncStep1)
              syncProtocol.writeSyncStep1(encoder, room.doc)
              ws.send(Buffer.from(encoding.toUint8Array(encoder)))
            }
            room.connections.set(ws, true)
            break

          case syncProtocol.messageYjsUpdate:
            syncProtocol.readUpdate(decoder, room.doc, ws)
            break

          default:
            // Awareness message (or custom)
            awarenessProtocol.applyAwarenessUpdate(room.awareness, arr, ws)
            break
        }
      } catch (err) {
        console.error('[Collab] Message error:', err)
      }
    })

    ws.on('close', () => {
      if (pingInterval) clearInterval(pingInterval)
      room.connections.delete(ws)
      if (room.connections.size === 0) {
        setTimeout(() => {
          const current = rooms.get(docName)
          if (current && current.connections.size === 0) {
            rooms.delete(docName)
            current.doc.destroy()
          }
        }, 30000)
      }
    })

    ws.on('error', () => {
      ws.close()
    })

    // Ping/pong to keep connection alive
    pingInterval = setInterval(() => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.ping()
      }
    }, 30000)
  })

  console.log('[Collab] WebSocket server ready (path /collaboration)')
}
