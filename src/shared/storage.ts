export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export const STORAGE_KEYS = {
  data: 'nomad:data:v1',
  saved: 'nomad:saved:v1',
} as const

/** localStorage si existe y es accesible (modo privado o cookies bloqueadas lanzan). */
export function browserStorage(): KeyValueStorage | null {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

export function readJson(storage: KeyValueStorage | null, key: string): unknown {
  try {
    return JSON.parse(storage?.getItem(key) ?? 'null')
  } catch (error) {
    console.warn('[storage] read failed', key, error)
    return null
  }
}

export function writeJson(storage: KeyValueStorage | null, key: string, value: unknown): void {
  try {
    storage?.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.warn('[storage] write failed', key, error)
  }
}

export function removeKeys(storage: KeyValueStorage | null, keys: string[]): void {
  try {
    keys.forEach((key) => storage?.removeItem(key))
  } catch (error) {
    console.warn('[storage] remove failed', error)
  }
}
