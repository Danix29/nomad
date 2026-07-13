import { describe, expect, it } from 'vitest'
import { MockRepository } from '../MockRepository'
import type { SeedData } from '../seed'

/** Seed mínimo: una autora y dos lugares idénticos salvo por isAdvertised. */
function neutralitySeed(): SeedData {
  return {
    users: [
      {
        id: 'a1',
        name: 'Autora',
        role: 'resident',
        neighborhood: 'Centro',
        meritPoints: 100,
        tier: 'explorador',
        walletBalance: 0,
      },
    ],
    places: [
      { id: 'p-ad', name: 'Anunciado', category: 'bar', neighborhood: 'Centro', lat: 0, lng: 0, isAdvertised: true },
      { id: 'p-org', name: 'Orgánico', category: 'bar', neighborhood: 'Centro', lat: 0, lng: 0, isAdvertised: false },
    ],
    recommendations: [],
    visits: [],
    rewards: [],
  }
}

describe('MockRepository — neutralidad publicitaria del flujo de creación', () => {
  it('addRecommendation asigna el MISMO organicScore en un lugar anunciado y en uno orgánico', async () => {
    const seed = neutralitySeed()
    const repo = new MockRepository(seed)
    const text = 'Una recomendación con longitud más que suficiente para el prototipo.'

    const onAdvertised = await repo.addRecommendation({ placeId: 'p-ad', authorId: 'a1', text })
    const onOrganic = await repo.addRecommendation({ placeId: 'p-org', authorId: 'a1', text })

    // Sanity de la fixture: los dos lugares solo se diferencian en isAdvertised.
    expect(seed.places.find((p) => p.id === 'p-ad')?.isAdvertised).toBe(true)
    expect(seed.places.find((p) => p.id === 'p-org')?.isAdvertised).toBe(false)

    // Si el flujo de creación leyera isAdvertised para dar un boost, esta aserción fallaría.
    // Este es el guard falsable que el test unitario de calculateOrganicScore no puede dar
    // (su firma son dos números y la publicidad no puede entrar por construcción).
    expect(onAdvertised.organicScore).toBe(onOrganic.organicScore)
  })
})
