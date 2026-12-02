export interface EntryHash {
  id: string
  /**
   * Opaque identifier of the content of the entry file. Hashes must be equal exactly if the file content is equal,
   * independent of entry ID and commit. The Git blob hash of the entry file satisfies this.
   */
  hash: string
}
