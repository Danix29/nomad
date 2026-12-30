import { describe, expect, it, vi } from 'vitest'
import { MockRepository } from '../MockRepository'
import { createSeedData } from '../seed'
import { memoryStorage } from '../../shared/__tests__/memoryStorage'
import { STORAGE_KEYS } from '../../shared/storage'

const input = { placeId: 'p-ojala', authorId: 'u-ana', text: 'una recomendación suficientemente larga' }
const open = (storage: ReturnType<typeof memoryStorage>) => new MockRepository(createSeedData(), storage)

describe('MockRepository con persistencia', () => {
  it('recomendaciones, visitas y mérito sobreviven a una recarga, con las fechas como Date', async () => {
    const storage = memoryStorage()
    const first = open(storage)
    const rec = await first.addRecommendation(input)
    await first.addVisit({ touristId: 'u-emma', recommendationId: rec.id, method: 'qr' })
    const [author] = (await first.getUsers()).filter((u) => u.id === 'u-ana')
    await first.updateUser({ ...author, meritPoints: 95 })

    const second = open(storage)
    const restored = (await second.getRecommendations()).find((r) => r.id === rec.id)
    expect(restored?.createdAt).toBeInstanceOf(Date)
    expect((await second.getVisits()).at(-1)?.validatedAt).toBeInstanceOf(Date)
    expect((await second.getUsers()).find((u) => u.id === 'u-ana')?.meritPoints).toBe(95)
  })

  it.each(['{no es json', '{"recommendations":1}', 'null', '{"users":[],"recommendations":[null],"visits":[]}'])('ignora datos corruptos: %s', async (raw) => {
    const storage = memoryStorage({ [STORAGE_KEYS.data]: raw })
    expect(await open(storage).getRecommendations()).toHaveLength(8)
  })

  it('sigue funcionando si el almacenamiento está lleno o bloqueado', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const broken = {
      getItem: () => { throw new Error('blocked') },
      setItem: () => { throw new Error('quota') },
      removeItem: () => { throw new Error('blocked') },
    }
    const repository = new MockRepository(createSeedData(), broken)
    await expect(repository.addRecommendation(input)).resolves.toBeDefined()
    expect(await repository.getRecommendations()).toHaveLength(9)
  })
})
