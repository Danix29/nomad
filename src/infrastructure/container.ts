import type { IDataRepository } from '../domain/repositories/IDataRepository'
import { MockRepository } from './MockRepository'

let repository: IDataRepository = new MockRepository()

export function getRepository(): IDataRepository {
  return repository
}

export function setRepository(next: IDataRepository): void {
  repository = next
}
