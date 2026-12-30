import { describe, expect, it } from 'vitest'
import { boundsOf, MADRID_BOUNDS, pinSize } from '../mapGeometry'

describe('mapGeometry', () => {
  it('el tamaño del pin crece con las visitas entre 28 y 48 px', () => {
    expect(pinSize(0, 24)).toBe(28)
    expect(pinSize(12, 24)).toBe(38)
    expect(pinSize(24, 24)).toBe(48)
    expect(pinSize(0, 0)).toBe(28)
  })

  it('los límites cubren todos los lugares', () => {
    expect(
      boundsOf([{ lat: 40.4, lng: -3.7 }, { lat: 40.3, lng: -3.8 }, { lat: 40.5, lng: -3.6 }]),
    ).toEqual([[40.3, -3.8], [40.5, -3.6]])
  })

  it('sin lugares usa Madrid', () => {
    expect(boundsOf([])).toEqual(MADRID_BOUNDS)
  })
})
