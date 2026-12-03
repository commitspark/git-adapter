import { CommitAuthor } from './commit-author.ts'
import { EntryDraft } from './entry-draft.ts'

export interface CommitDraft {
  /**
   * Name of the branch to commit to.
   */
  ref: string
  /**
   * Hash of the commit that the caller read and validated the draft against. The new commit must have this commit as
   * its parent, and the branch must only be moved to the new commit if it still points to `parentSha`. Otherwise,
   * adapters must throw a `GitAdapterError` with code `CONFLICT`, so that callers can repeat their work against the
   * new branch head instead of overwriting changes they have not seen.
   */
  parentSha: string
  /**
   * Commit message summarizing the change in a single line, i.e. without line breaks.
   */
  message: string
  /**
   * Optional details of the change, which may span multiple lines. Adapters should pass the body separately from
   * `message` to APIs that support it, and otherwise append it to `message` in the Git commit message, separated by a
   * blank line.
   */
  body?: string
  /**
   * Optional person who made the change, e.g. a user of an editing application who has no access to the repository
   * at the Git provider. If not set, the identity the adapter commits with is the author. If set, adapters must record
   * this person as the author of the commit and keep the identity they commit with as the committer. Adapters whose
   * commit API cannot set the author, or that do not set it, must document this and instead append the trailer
   * `Co-authored-by: name <email>` with name and email address of this person to the body as its last paragraph,
   * separated by a blank line, e.g. `Co-authored-by: Jane Doe <jane@example.com>`. If `body` is not set, the trailer
   * forms the body. Callers must pass a name and an email address that are not empty and contain neither `<`, `>` nor
   * line breaks; adapters are not required to validate them.
   */
  author?: CommitAuthor
  /**
   * Schema to write to the schema file in the same commit as the entries. The schema file is left unchanged if not set.
   */
  schema?: string
  entries: EntryDraft[]
}
