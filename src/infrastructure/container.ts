import type { IDataRepository } from '../domain/repositories/IDataRepository'
import { MockRepository } from './MockRepository'
import { createSeedData } from './seed'
import { browserStorage } from '../shared/storage'

let repository: IDataRepository = new MockRepository(createSeedData(), browserStorage())

export function getRepository(): IDataRepository {
  return repository
}

export function setRepository(next: IDataRepository): void {
  repository = next
}
