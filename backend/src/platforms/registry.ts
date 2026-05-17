// backend/src/platforms/registry.ts
import { PlatformAdapter } from './types'

const adapters = new Map<string, PlatformAdapter>()

export function registerAdapter(adapter: PlatformAdapter): void {
  if (adapters.has(adapter.id)) {
    throw new Error(`Platform adapter "${adapter.id}" already registered`)
  }
  adapters.set(adapter.id, adapter)
}

export function getAdapter(id: string): PlatformAdapter | undefined {
  return adapters.get(id)
}

export function getAdapterOrThrow(id: string): PlatformAdapter {
  const adapter = adapters.get(id)
  if (!adapter) throw new Error(`Unknown platform: "${id}"`)
  return adapter
}

export function getAllAdapters(): PlatformAdapter[] {
  return Array.from(adapters.values())
}

export function getAdaptersByMethod(method: string): PlatformAdapter[] {
  return getAllAdapters().filter(a => a.publishMethod === method)
}

export function getAdapterIds(): string[] {
  return Array.from(adapters.keys())
}
