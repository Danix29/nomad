import { afterEach, describe, expect, it, vi } from 'vitest'
import { memoryStorage } from '../../../shared/__tests__/memoryStorage'
import { STORAGE_KEYS } from '../../../shared/storage'

async function freshStore(initial: Record<string, string> = {}) {
  const storage = memoryStorage(initial)
  vi.stubGlobal('localStorage', storage)
  vi.resetModules()
  const { useSavedStore } = await import('../useSavedStore')
  return { storage, useSavedStore }
}

describe('useSavedStore persistente', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('recupera y guarda los favoritos', async () => {
    const { storage, useSavedStore } = await freshStore({ [STORAGE_KEYS.saved]: '["p-ojala"]' })
    expect(useSavedStore.getState().isSaved('p-ojala')).toBe(true)

    useSavedStore.getState().toggle('p-baobab')
    expect(JSON.parse(storage.getItem(STORAGE_KEYS.saved)!)).toEqual(['p-ojala', 'p-baobab'])
  })

  it.each(['{mal', '{"a":1}', '[1,2]'])('ignora un valor corrupto: %s', async (raw) => {
    const { useSavedStore } = await freshStore({ [STORAGE_KEYS.saved]: raw })
    expect(useSavedStore.getState().savedIds.size).toBe(0)
  })
})
