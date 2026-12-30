import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MockRepository } from '../../../infrastructure/MockRepository'
import { setRepository } from '../../../infrastructure/container'
import { useFeedStore } from '../useFeedStore'
import { useUserStore } from '../useUserStore'

function failing(method: 'getPlaces' | 'getUsers' | 'addVisit'): MockRepository {
  const repository = new MockRepository()
  vi.spyOn(repository, method).mockRejectedValue(new Error('boom'))
  return repository
}

describe('manejo de errores de los stores', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    useFeedStore.setState(useFeedStore.getInitialState())
    useUserStore.setState(useUserStore.getInitialState())
  })

  it('load del feed marca error sin lanzar y se recupera al reintentar', async () => {
    setRepository(failing('getPlaces'))
    await useFeedStore.getState().load()
    expect(useFeedStore.getState()).toMatchObject({ error: true, loaded: false })

    setRepository(new MockRepository())
    await useFeedStore.getState().load()
    expect(useFeedStore.getState()).toMatchObject({ error: false, loaded: true })
  })

  it('load de usuarios marca error sin lanzar', async () => {
    setRepository(failing('getUsers'))
    await useUserStore.getState().load()
    expect(useUserStore.getState()).toMatchObject({ error: true, loaded: false })
  })

  it('validateVisit devuelve un resultado fallido si el repositorio rechaza', async () => {
    setRepository(failing('addVisit'))
    await useUserStore.getState().load()
    await useFeedStore.getState().load()
    useUserStore.getState().switchRole('tourist')

    const result = await useFeedStore.getState().validateVisit('r2', 'qr')

    expect(result).toEqual({ ok: false, message: 'No se pudo validar la visita. Inténtalo de nuevo.' })
    expect(console.error).toHaveBeenCalled()
  })
})
