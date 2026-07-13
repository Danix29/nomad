import type { User } from '../domain/entities/User'
import type { Place } from '../domain/entities/Place'
import type { Recommendation } from '../domain/entities/Recommendation'
import type { Visit } from '../domain/entities/Visit'
import type { RewardEntry } from '../domain/entities/Reward'
import { calculateTier } from '../domain/services/tierCalculator'
import { calculateOrganicScore } from '../domain/services/meritPool'

export interface SeedData {
  users: User[]
  places: Place[]
  recommendations: Recommendation[]
  visits: Visit[]
  rewards: RewardEntry[]
}

function makeResident(
  id: string,
  name: string,
  neighborhood: string,
  meritPoints: number,
  isErasmus = false,
): User {
  return {
    id,
    name,
    role: 'resident',
    neighborhood,
    meritPoints,
    tier: calculateTier(meritPoints),
    walletBalance: 0,
    isErasmus,
  }
}

function makeTourist(id: string, name: string): User {
  return { id, name, role: 'tourist', meritPoints: 0, tier: 'iniciado', walletBalance: 0 }
}

export function createSeedData(): SeedData {
  // meritPoints representa el mérito histórico ACUMULADO del residente (de múltiples fuentes
  // previas al piloto), no 10× las visitas que trae este seed; por eso no tiene que ser
  // múltiplo de MERIT_PER_VALIDATED_VISIT ni cuadrar con Σ validatedVisits de sus recomendaciones.
  const residents = [
    makeResident('u-lucia', 'Lucía Ramírez', 'Malasaña', 220),
    makeResident('u-marcos', 'Marcos Vidal', 'Lavapiés', 160),
    makeResident('u-ana', 'Ana Torres', 'Usera', 85),
    makeResident('u-giulia', 'Giulia Bianchi', 'Malasaña', 45, true),
    makeResident('u-tomas', 'Tomáš Král', 'Carabanchel', 60, true),
  ]

  const tourists = [
    makeTourist('u-emma', 'Emma Schmidt'),
    makeTourist('u-john', 'John Davis'),
    makeTourist('u-akira', 'Akira Mori'),
    makeTourist('u-sofia', 'Sofía Pereira'),
  ]

  const places: Place[] = [
    { id: 'p-bicicleta', name: 'Café La Bicicleta', category: 'bar', neighborhood: 'Malasaña', lat: 40.4266, lng: -3.7038, isAdvertised: false },
    { id: 'p-ojala', name: 'Ojalá', category: 'restaurant', neighborhood: 'Malasaña', lat: 40.4259, lng: -3.7047, isAdvertised: false },
    { id: 'p-horizonte', name: 'Restaurante Horizonte', category: 'restaurant', neighborhood: 'Malasaña', lat: 40.4249, lng: -3.7021, isAdvertised: true },
    { id: 'p-antonio', name: 'Taberna Antonio Sánchez', category: 'bar', neighborhood: 'Lavapiés', lat: 40.4088, lng: -3.7009, isAdvertised: false },
    { id: 'p-baobab', name: 'Baobab', category: 'restaurant', neighborhood: 'Lavapiés', lat: 40.4079, lng: -3.6994, isAdvertised: false },
    { id: 'p-tabacalera', name: 'La Tabacalera', category: 'leisure', neighborhood: 'Lavapiés', lat: 40.4055, lng: -3.7027, isAdvertised: false },
    { id: 'p-cerro', name: 'Café del Cerro', category: 'bar', neighborhood: 'Carabanchel', lat: 40.3838, lng: -3.7333, isAdvertised: false },
    { id: 'p-pradera', name: 'Pradera de San Isidro', category: 'leisure', neighborhood: 'Carabanchel', lat: 40.4021, lng: -3.7266, isAdvertised: false },
    { id: 'p-dimsum', name: 'Dim Sum Club Usera', category: 'restaurant', neighborhood: 'Usera', lat: 40.3844, lng: -3.7069, isAdvertised: false },
    { id: 'p-skylounge', name: 'Sky Lounge Madrid Río', category: 'leisure', neighborhood: 'Usera', lat: 40.3919, lng: -3.7101, isAdvertised: true },
  ]

  const meritOf = (id: string): number => residents.find((r) => r.id === id)?.meritPoints ?? 0

  const makeRec = (
    id: string,
    placeId: string,
    authorId: string,
    text: string,
    createdAt: string,
    validatedVisits: number,
  ): Recommendation => ({
    id,
    placeId,
    authorId,
    text,
    createdAt: new Date(createdAt),
    validatedVisits,
    organicScore: calculateOrganicScore(validatedVisits, meritOf(authorId)),
  })

  const recommendations: Recommendation[] = [
    makeRec('r1', 'p-bicicleta', 'u-lucia', 'El mejor flat white del barrio y mesas donde nadie te mete prisa. Ve entre semana a media mañana.', '2026-04-02T10:00:00Z', 24),
    makeRec('r2', 'p-ojala', 'u-lucia', 'Baja a la "playa" del sótano con arena de verdad. El brunch aguanta el hype: pide los huevos benedictinos.', '2026-04-18T17:30:00Z', 15),
    makeRec('r3', 'p-antonio', 'u-marcos', 'Taberna con más de dos siglos: rabo de toro y vermú de grifo entre paredes de historia torera.', '2026-03-25T13:00:00Z', 18),
    makeRec('r4', 'p-baobab', 'u-marcos', 'Cocina senegalesa auténtica: el yassa de pollo y el bissap. Barato, generoso y con música que abraza.', '2026-05-06T20:00:00Z', 9),
    makeRec('r5', 'p-dimsum', 'u-ana', 'El dim sum más honesto al sur del río. Pide los xiao long bao y pregunta por el menú fuera de carta.', '2026-05-11T14:00:00Z', 12),
    makeRec('r6', 'p-tabacalera', 'u-giulia', 'Centro social autogestionado con exposiciones que cambian cada mes. Entra sin plan y déjate llevar.', '2026-05-24T19:00:00Z', 6),
    makeRec('r7', 'p-cerro', 'u-tomas', 'Café de barrio con tostas enormes y terraza tranquila. Los sábados hay vermú con música en vinilo.', '2026-06-01T11:00:00Z', 7),
    makeRec('r8', 'p-horizonte', 'u-lucia', 'Aunque ahora se anuncien, su menú del día sigue siendo honesto: cocido los jueves y postre casero.', '2026-06-08T13:30:00Z', 5),
  ]

  const visits: Visit[] = [
    { id: 'v1', touristId: 'u-emma', recommendationId: 'r1', validatedAt: new Date('2026-06-12T11:00:00Z'), method: 'qr' },
    { id: 'v2', touristId: 'u-john', recommendationId: 'r1', validatedAt: new Date('2026-06-14T12:30:00Z'), method: 'checkin' },
    { id: 'v3', touristId: 'u-akira', recommendationId: 'r3', validatedAt: new Date('2026-06-15T14:00:00Z'), method: 'qr' },
    { id: 'v4', touristId: 'u-emma', recommendationId: 'r3', validatedAt: new Date('2026-06-18T13:15:00Z'), method: 'checkin' },
    { id: 'v5', touristId: 'u-sofia', recommendationId: 'r5', validatedAt: new Date('2026-06-21T15:00:00Z'), method: 'qr' },
    { id: 'v6', touristId: 'u-john', recommendationId: 'r6', validatedAt: new Date('2026-06-25T18:40:00Z'), method: 'checkin' },
  ]

  const rewards: RewardEntry[] = [
    { id: 'rw1', residentId: 'u-lucia', month: '2026-05', amount: 78.4 },
    { id: 'rw2', residentId: 'u-lucia', month: '2026-06', amount: 81.2 },
    { id: 'rw3', residentId: 'u-marcos', month: '2026-05', amount: 55.0 },
    { id: 'rw4', residentId: 'u-marcos', month: '2026-06', amount: 58.9 },
    { id: 'rw5', residentId: 'u-ana', month: '2026-05', amount: 30.1 },
    { id: 'rw6', residentId: 'u-ana', month: '2026-06', amount: 31.4 },
    { id: 'rw7', residentId: 'u-giulia', month: '2026-05', amount: 15.2 },
    { id: 'rw8', residentId: 'u-giulia', month: '2026-06', amount: 16.5 },
    { id: 'rw9', residentId: 'u-tomas', month: '2026-05', amount: 21.0 },
    { id: 'rw10', residentId: 'u-tomas', month: '2026-06', amount: 22.1 },
  ]

  for (const resident of residents) {
    resident.walletBalance = rewards
      .filter((rw) => rw.residentId === resident.id)
      .reduce((sum, rw) => sum + rw.amount, 0)
  }

  return { users: [...residents, ...tourists], places, recommendations, visits, rewards }
}
