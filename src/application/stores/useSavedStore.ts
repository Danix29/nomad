import { create } from 'zustand'
import { browserStorage, readJson, STORAGE_KEYS, writeJson } from '../../shared/storage'

function loadSaved(): ReadonlySet<string> {
  const data = readJson(browserStorage(), STORAGE_KEYS.saved)
  return new Set(Array.isArray(data) ? data.filter((id): id is string => typeof id === 'string') : [])
}

/**
 * Lugares guardados por el usuario (favoritos). Persiste en localStorage y es ortogonal
 * al mérito: guardar NO influye en el organicScore ni en el ranking, solo es
 * una lista personal del usuario.
 */
interface SavedState {
  savedIds: ReadonlySet<string>
  toggle: (placeId: string) => void
  isSaved: (placeId: string) => boolean
  clear: () => void
}

export const useSavedStore = create<SavedState>()((set, get) => ({
  savedIds: loadSaved(),

  toggle(placeId) {
    set((state) => {
      const next = new Set(state.savedIds)
      if (next.has(placeId)) next.delete(placeId)
      else next.add(placeId)
      writeJson(browserStorage(), STORAGE_KEYS.saved, [...next])
      return { savedIds: next }
    })
  },

  isSaved(placeId) {
    return get().savedIds.has(placeId)
  },

  clear() {
    writeJson(browserStorage(), STORAGE_KEYS.saved, [])
    set({ savedIds: new Set() })
  },
}))
