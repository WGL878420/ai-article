<script setup lang="ts">
import { onMounted, onUnmounted, shallowRef, ref, watch } from 'vue'
import * as Y from 'yjs'
import { WebsocketProvider } from 'y-websocket'
import { ySyncPlugin, yCursorPlugin, yUndoPlugin } from 'y-prosemirror'
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import Highlight from '@tiptap/extension-highlight'
import Underline from '@tiptap/extension-underline'
import TaskList from '@tiptap/extension-task-list'
import TaskItem from '@tiptap/extension-task-item'
import Link from '@tiptap/extension-link'
import ImageExtension from '@tiptap/extension-image'
import { Table } from '@tiptap/extension-table'
import TableRow from '@tiptap/extension-table-row'
import TableCell from '@tiptap/extension-table-cell'
import TableHeader from '@tiptap/extension-table-header'
import * as awarenessProtocol from 'y-protocols/awareness'
import { Plugin, PluginKey } from 'prosemirror-state'
import { Decoration, DecorationSet } from 'prosemirror-view'
import type { CollabUser, CollabComment } from '../../types'
import {
  Bold, Italic, Underline as UnderlineIcon, Strikethrough, Code,
  List, ListOrdered, Quote, Heading1, Heading2, Heading3,
  Undo2, Redo2, Eye, Pencil, MessageSquare,
} from 'lucide-vue-next'

const props = defineProps<{
  docId: number
  user: CollabUser | null
  initialHtml?: string | null
  htmlPreview?: string | null
  comments?: CollabComment[]
  scrollToCommentId?: number | null
}>()

const emit = defineEmits<{
  (e: 'users-changed', users: Array<{ id: number; name: string; color: string }>): void
  (e: 'addComment', text: string, selection: { from: number; to: number } | null): void
}>()

// Scroll to comment position when scrollToCommentId changes
watch(() => props.scrollToCommentId, (id) => {
  if (id == null || !editorRef.value) return
  const comment = props.comments?.find(c => c.id === id || c.replies?.some(r => r.id === id))
  const target = comment?.replies?.find(r => r.id === id) || comment
  if (!target?.selection) return
  const sel = target.selection as { from: number; to: number }
  try {
    editorRef.value.chain().setTextSelection(sel.from).scrollIntoView().run()
  } catch { /* position may be invalid if doc changed */ }
})

// Comment decoration plugin
const commentPluginKey = new PluginKey('comments')
function createCommentPlugin() {
  return new Plugin({
    key: commentPluginKey,
    state: {
      init() { return DecorationSet.empty },
      apply(tr, set) { return set.map(tr.mapping, tr.doc) },
    },
    props: {
      decorations(state) {
        const pluginState = commentPluginKey.getState(state) as DecorationSet | undefined
        return pluginState || DecorationSet.empty
      },
    },
  })
}

function updateCommentDecorations() {
  if (!editorRef.value) return
  const comments = props.comments || []
  const decos: Decoration[] = []
  const commentColor = '#FBBF24' // amber
  const resolvedColor = '#34D399' // emerald

  function addDeco(c: CollabComment) {
    if (!c.selection) return
    const sel = c.selection as { from: number; to: number }
    if (sel.from === sel.to) return
    try {
      const color = c.resolved ? resolvedColor : commentColor
      decos.push(Decoration.inline(sel.from, sel.to, {
        class: 'comment-highlight',
        style: `background-color: ${color}40; border-bottom: 2px solid ${color}; cursor: pointer;`,
      }, { inclusiveStart: false, inclusiveEnd: false }))
    } catch { /* invalid position */ }
    c.replies?.forEach(addDeco)
  }

  comments.forEach(addDeco)

  const tr = editorRef.value.state.tr
  tr.setMeta(commentPluginKey, DecorationSet.create(editorRef.value.state.doc, decos))
  editorRef.value.view.dispatch(tr)
}

watch(() => props.comments, () => {
  setTimeout(() => updateCommentDecorations(), 100)
}, { deep: true })

const ydoc = new Y.Doc()
const fragment = ydoc.getXmlFragment('prosemirror')
const awareness = new awarenessProtocol.Awareness(ydoc)
let provider: WebsocketProvider | null = null
const editorRef = shallowRef<Editor | null>(null)
const previewMode = ref(false)

function togglePreview() {
  previewMode.value = !previewMode.value
  if (editorRef.value) {
    editorRef.value.setEditable(!previewMode.value)
  }
}

// Separate state for HTML raw preview
const showHtmlPreview = ref(false)
function toggleHtmlPreview() {
  showHtmlPreview.value = !showHtmlPreview.value
  if (editorRef.value) {
    editorRef.value.setEditable(showHtmlPreview.value)
  }
}

// Right-click context menu for inline comments
const contextMenu = ref({ show: false, x: 0, y: 0, selectedText: '' })
function onEditorContextMenu(e: MouseEvent) {
  e.preventDefault()
  const sel = window.getSelection()
  const text = sel?.toString().trim() || ''
  contextMenu.value = { show: true, x: e.clientX, y: e.clientY, selectedText: text }
}
function closeContextMenu() { contextMenu.value.show = false }
function handleInlineComment() {
  const text = contextMenu.value.selectedText
  // Get ProseMirror selection position
  let sel: { from: number; to: number } | null = null
  if (editorRef.value) {
    const { from, to } = editorRef.value.state.selection
    if (from !== to) sel = { from, to }
  }
  emit('addComment', text, sel)
  contextMenu.value.show = false
}

const userColors = [
  '#2166AC', '#D73027', '#F46D43', '#FDAE61', '#66BD63',
  '#1A9850', '#3288BD', '#5E4FA2', '#9E0142', '#ABD9E9',
]

function getColor(name: string) {
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash)
  return userColors[Math.abs(hash) % userColors.length]
}

onMounted(() => {
  if (props.user) {
    awareness.setLocalStateField('user', {
      name: props.user.nickname,
      color: getColor(props.user.nickname),
    })
  }

  awareness.on('change', () => {
    const users: Array<{ id: number; name: string; color: string }> = []
    awareness.getStates().forEach((state: any, clientId: number) => {
      if (state.user) {
        users.push({
          id: clientId,
          name: state.user.name || '匿名',
          color: state.user.color || '#999',
        })
      }
    })
    emit('users-changed', users)
  })

  // Connect WebSocket directly to backend (bypass Vite proxy for WS)
  const backendHost = window.location.hostname + ':3001'
  const wsUrl = `ws://${backendHost}/collaboration?doc=${props.docId}`
  provider = new WebsocketProvider(wsUrl, `doc-${props.docId}`, ydoc, { awareness } as any)

  const editor = new Editor({
    element: document.querySelector(`[data-collab-editor="${props.docId}"]`) as HTMLElement,
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: '开始编辑文档内容...' }),
      Highlight,
      Underline,
      TaskList,
      TaskItem.configure({ nested: true }),
      Link.configure({ openOnClick: false }),
      ImageExtension,
      Table.configure({ resizable: true }),
      TableRow,
      TableCell,
      TableHeader,
      ySyncPlugin(fragment),
      yCursorPlugin(awareness, {
        cursorBuilder: (user: any) => {
          const name = user.name || '匿名'
          const color = user.color || '#999'
          const cursor = document.createElement('span')
          cursor.setAttribute('class', 'collab-cursor')
          cursor.style.borderLeft = `2px solid ${color}`
          cursor.style.marginLeft = '-1px'
          cursor.style.marginRight = '-1px'

          const label = document.createElement('span')
          label.setAttribute('class', 'collab-cursor-label')
          label.style.backgroundColor = color
          label.style.color = '#fff'
          label.style.fontSize = '10px'
          label.style.padding = '1px 5px'
          label.style.borderRadius = '3px 3px 3px 0'
          label.style.position = 'absolute'
          label.style.top = '-1.2em'
          label.style.left = '-1px'
          label.style.whiteSpace = 'nowrap'
          label.style.fontWeight = '600'
          label.textContent = name
          cursor.appendChild(label)
          return cursor
        },
      }),
      yUndoPlugin(),
      createCommentPlugin(),
    ],
    editorProps: {
      attributes: {
        class: 'prose prose-sm dark:prose-invert max-w-none focus:outline-none p-3 min-h-[300px]',
      },
    },
  })

  editorRef.value = editor
  // Initial comment decoration render
  setTimeout(() => updateCommentDecorations(), 500)

  // Import initial HTML content via REST API (bypasses broken sync protocol)
  if (props.initialHtml) {
    const tryImport = async (attempt: number) => {
      if (!editor || editor.isDestroyed) return
      const html = editor.getHTML()
      const empty = !html || html === '<p></p>'
      if (!empty && attempt > 0) return
      if (attempt >= 5) return

      if (empty) {
        editor.commands.setContent(props.initialHtml!)
        // Persist yjs_state to backend via REST
        try {
          const { default: axios } = await import('axios')
          const update = Y.encodeStateAsUpdate(ydoc)
          const base64 = btoa(String.fromCharCode(...update))
          await axios.put(`/api/collaboration/documents/${props.docId}`, {
            yjs_state: base64,
          })
          await axios.post(`/api/collaboration/documents/${props.docId}/operations`, {
            user_id: props.user?.id,
            op_type: 'html_block_edit',
            summary: '导入了HTML文档内容',
          })
        } catch (err) {
          console.error('[Tiptap] Failed to persist imported content', err)
        }
        return
      }
      setTimeout(() => tryImport(attempt + 1), 800)
    }
    setTimeout(() => tryImport(0), 1000)
  }
})

onUnmounted(() => {
  editorRef.value?.destroy()
  provider?.destroy()
  awareness.destroy()
  ydoc.destroy()
})
</script>

<template>
  <div class="flex flex-col h-full">
    <!-- Toolbar -->
    <div class="flex items-center gap-0.5 px-2 py-1.5 border-b border-divider bg-canvas flex-wrap">
      <button class="toolbar-btn" :class="{ 'is-active': editorRef?.isActive('bold') }" @click="editorRef?.chain().focus().toggleBold().run()" title="粗体 (Ctrl+B)">
        <Bold class="h-4 w-4" />
      </button>
      <button class="toolbar-btn" :class="{ 'is-active': editorRef?.isActive('italic') }" @click="editorRef?.chain().focus().toggleItalic().run()" title="斜体 (Ctrl+I)">
        <Italic class="h-4 w-4" />
      </button>
      <button class="toolbar-btn" :class="{ 'is-active': editorRef?.isActive('underline') }" @click="editorRef?.chain().focus().toggleUnderline().run()" title="下划线 (Ctrl+U)">
        <UnderlineIcon class="h-4 w-4" />
      </button>
      <button class="toolbar-btn" :class="{ 'is-active': editorRef?.isActive('strike') }" @click="editorRef?.chain().focus().toggleStrike().run()" title="删除线">
        <Strikethrough class="h-4 w-4" />
      </button>
      <button class="toolbar-btn" :class="{ 'is-active': editorRef?.isActive('code') }" @click="editorRef?.chain().focus().toggleCode().run()" title="行内代码">
        <Code class="h-4 w-4" />
      </button>
      <button class="toolbar-btn" :class="{ 'is-active': editorRef?.isActive('highlight') }" @click="editorRef?.chain().focus().toggleHighlight().run()" title="高亮">
        <span class="text-xs font-bold">A</span>
      </button>
      <div class="w-px h-5 bg-divider mx-1" />
      <button class="toolbar-btn" :class="{ 'is-active': editorRef?.isActive('heading', { level: 1 }) }" @click="editorRef?.chain().focus().toggleHeading({ level: 1 }).run()" title="标题1">
        <Heading1 class="h-4 w-4" />
      </button>
      <button class="toolbar-btn" :class="{ 'is-active': editorRef?.isActive('heading', { level: 2 }) }" @click="editorRef?.chain().focus().toggleHeading({ level: 2 }).run()" title="标题2">
        <Heading2 class="h-4 w-4" />
      </button>
      <button class="toolbar-btn" :class="{ 'is-active': editorRef?.isActive('heading', { level: 3 }) }" @click="editorRef?.chain().focus().toggleHeading({ level: 3 }).run()" title="标题3">
        <Heading3 class="h-4 w-4" />
      </button>
      <div class="w-px h-5 bg-divider mx-1" />
      <button class="toolbar-btn" :class="{ 'is-active': editorRef?.isActive('bulletList') }" @click="editorRef?.chain().focus().toggleBulletList().run()" title="无序列表">
        <List class="h-4 w-4" />
      </button>
      <button class="toolbar-btn" :class="{ 'is-active': editorRef?.isActive('orderedList') }" @click="editorRef?.chain().focus().toggleOrderedList().run()" title="有序列表">
        <ListOrdered class="h-4 w-4" />
      </button>
      <button class="toolbar-btn" :class="{ 'is-active': editorRef?.isActive('taskList') }" @click="editorRef?.chain().focus().toggleTaskList().run()" title="任务列表">
        <span class="text-xs font-semibold">☑</span>
      </button>
      <button class="toolbar-btn" :class="{ 'is-active': editorRef?.isActive('blockquote') }" @click="editorRef?.chain().focus().toggleBlockquote().run()" title="引用">
        <Quote class="h-4 w-4" />
      </button>
      <div class="w-px h-5 bg-divider mx-1" />
      <button class="toolbar-btn" @click="editorRef?.chain().focus().undo().run()" title="撤销 (Ctrl+Z)">
        <Undo2 class="h-4 w-4" />
      </button>
      <button class="toolbar-btn" @click="editorRef?.chain().focus().redo().run()" title="重做 (Ctrl+Shift+Z)">
        <Redo2 class="h-4 w-4" />
      </button>
      <div class="w-px h-5 bg-divider mx-1" />
      <button
        class="toolbar-btn"
        :class="{ 'is-active': previewMode }"
        @click="togglePreview"
        :title="previewMode ? '切换到编辑模式' : '切换到富文本预览'"
      >
        <Eye v-if="!previewMode" class="h-4 w-4" />
        <Pencil v-else class="h-4 w-4" />
        <span class="text-[10px] ml-1 hidden sm:inline">{{ previewMode ? '编辑' : '预览' }}</span>
      </button>
      <button
        v-if="htmlPreview"
        class="toolbar-btn"
        :class="{ 'is-active': showHtmlPreview }"
        @click="toggleHtmlPreview"
        title="查看原始HTML页面渲染"
      >
        <Eye class="h-4 w-4" />
        <span class="text-[10px] ml-1 hidden sm:inline">HTML预览</span>
      </button>
    </div>

    <!-- Editor Content -->
    <div
      class="flex-1 overflow-y-auto relative"
      :class="{ 'preview-mode': previewMode }"
      @contextmenu.capture="onEditorContextMenu"
      @click="closeContextMenu"
    >
      <div :data-collab-editor="docId" v-show="!showHtmlPreview" />
      <template v-if="showHtmlPreview && htmlPreview">
        <iframe
          :srcdoc="htmlPreview"
          class="w-full h-full border-none"
          sandbox="allow-scripts"
        />
      </template>
    </div>

    <!-- Context Menu -->
    <Teleport to="body">
      <div
        v-if="contextMenu.show"
        class="fixed z-[999] rounded-lg border border-divider bg-card shadow-xl py-1 min-w-[140px]"
        :style="{ left: contextMenu.x + 'px', top: contextMenu.y + 'px' }"
      >
        <button
          class="w-full text-left px-3 py-1.5 text-xs text-body hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors flex items-center gap-2"
          @click.stop="handleInlineComment"
        >
          <MessageSquare class="h-3 w-3" />
          添加评论{{ contextMenu.selectedText ? ' "' + contextMenu.selectedText.substring(0, 30) + (contextMenu.selectedText.length > 30 ? '...' : '') + '"' : ' (此处)' }}
        </button>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.toolbar-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.25rem;
  padding: 0.25rem;
  color: var(--cv-hint);
  border: none;
  background: transparent;
  cursor: pointer;
  transition: color 0.15s, background-color 0.15s;
}
.toolbar-btn :deep(svg) {
  width: 14px;
  height: 14px;
}
.toolbar-btn:hover {
  color: var(--cv-body);
  background: #f5f5f4;
}
.dark .toolbar-btn:hover {
  background: #1e293b;
}
.toolbar-btn.is-active {
  color: var(--cp-700);
  background: var(--cp-100);
}
.dark .toolbar-btn.is-active {
  color: var(--cp-400);
  background: rgba(59, 130, 246, 0.2);
}

/* Preview mode styles */
.preview-mode .ProseMirror {
  max-width: 720px;
  margin: 0 auto;
  padding: 2rem 1rem;
  font-family: "Noto Serif SC", "Noto Sans SC", serif;
  font-size: 16px;
  line-height: 1.8;
  color: #44403c;
}
.dark .preview-mode .ProseMirror {
  color: #cbd5e1;
}
.preview-mode .collab-cursor,
.preview-mode .collab-cursor-label {
  display: none;
}
</style>

<style>
.collab-cursor { position: relative; }

/* Comment highlight decoration */
:deep(.comment-highlight) {
  border-radius: 2px;
  transition: background-color 0.2s;
}
:deep(.comment-highlight:hover) {
  filter: brightness(0.9);
}
</style>
