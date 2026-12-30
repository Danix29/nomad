import { describe, expect, it } from 'vitest'
import { DEFAULT_FILTERS } from '../../application/stores/useFeedStore'
import { activeFilterCount } from '../activeFilterCount'

describe('activeFilterCount', () => {
  it('es cero por defecto; la búsqueda y el orden no cuentan (la búsqueda está a la vista)', () => {
    expect(activeFilterCount({ ...DEFAULT_FILTERS, search: 'x', sort: 'recent' })).toBe(0)
  })

  it('cuenta categoría, barrio y guardados', () => {
    expect(
      activeFilterCount({ ...DEFAULT_FILTERS, category: 'bar', neighborhood: 'Usera', onlySaved: true }),
    ).toBe(3)
  })
})
