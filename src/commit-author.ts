import { ErrorCode, GitAdapterError } from './errors.ts'
import { CommitAuthor } from './model/commit-author.ts'

// Git writes an identity as `name <email>` on a single line, so these characters would break that format
const COMMIT_AUTHOR_INVALID_CHARACTERS = /[<>\u0000-\u001F\u007F]/

/**
 * Throws a `GitAdapterError` with code `BAD_REQUEST` if the given author is not valid. Name and email address must
 * not be empty or consist of whitespace only, and must not contain `<`, `>` or control characters, so that they fit
 * Git's single-line `name <email>` format, both in the author of a commit and in a trailer. Git itself may still
 * remove leading and trailing whitespace and punctuation when recording an author.
 */
export const validateCommitAuthor = (author: CommitAuthor): void => {
  if (typeof author !== 'object' || author === null) {
    throw new GitAdapterError(
      ErrorCode.BAD_REQUEST,
      'Commit author must be an object with name and email',
    )
  }
  for (const [field, value] of Object.entries({
    name: author.name,
    email: author.email,
  })) {
    if (typeof value !== 'string' || value.trim() === '') {
      throw new GitAdapterError(
        ErrorCode.BAD_REQUEST,
        `Commit author ${field} must not be empty`,
      )
    }
    if (COMMIT_AUTHOR_INVALID_CHARACTERS.test(value)) {
      throw new GitAdapterError(
        ErrorCode.BAD_REQUEST,
        `Commit author ${field} ${JSON.stringify(value)} contains invalid characters; characters < > and control characters are not permitted`,
      )
    }
  }
}

/**
 * Returns the given commit message body with a `Co-authored-by` trailer for the given author appended, separated from
 * the body by a blank line. Adapters use this if they cannot set the author of a commit. The trailer is always added as
 * a separate last paragraph, so trailers at the end of the given body are no longer the final trailer block, which Git
 * reads as trailers; in particular, a `Co-authored-by` line written into the body by an end user is not read as part of
 * the same trailer block as the author's trailer.
 */
export const appendCoAuthorTrailer = (
  body: string | undefined,
  author: CommitAuthor,
): string => {
  const trailer = `Co-authored-by: ${author.name} <${author.email}>`
  return body === undefined || body === '' ? trailer : `${body}\n\n${trailer}`
}
