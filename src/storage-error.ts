import type { StorageFromErrorEnum } from "./storage-type"

export class StorageFromError extends Error {
  constructor(type: StorageFromErrorEnum) {
    const message = `Must specify 'from' before ${type}`
    super(message)
  }
}