import { create } from 'zustand'

/**
 * Lugares guardados por el usuario (favoritos). Estado en memoria, ortogonal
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
  savedIds: new Set(),

  toggle(placeId) {
    set((state) => {
      const next = new Set(state.savedIds)
      if (next.has(placeId)) next.delete(placeId)
      else next.add(placeId)
      return { savedIds: next }
    })
  },

  isSaved(placeId) {
    return get().savedIds.has(placeId)
  },

  clear() {
    set({ savedIds: new Set() })
  },
}))
