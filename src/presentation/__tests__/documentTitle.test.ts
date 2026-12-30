import { describe, expect, it } from 'vitest'
import { documentTitle } from '../documentTitle'

const places = [{ id: 'p-ojala', name: 'Ojalá' }]

describe('documentTitle', () => {
  it.each([
    ['/', 'Descubrir · nomad'],
    ['/mapa', 'Mapa · nomad'],
    ['/pool', 'Pool de mérito · nomad'],
    ['/dashboard', 'Mi panel · nomad'],
    ['/new', 'Nueva recomendación · nomad'],
    ['/place/p-ojala', 'Ojalá · nomad'],
    ['/place/no-existe', 'Lugar no encontrado · nomad'],
    ['/otra', 'nomad'],
  ])('%s -> %s', (path, title) => {
    expect(documentTitle(path, places)).toBe(title)
  })
})
