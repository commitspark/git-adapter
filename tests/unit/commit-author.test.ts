import { ErrorCode } from '../../src/errors.ts'
import {
  appendCoAuthorTrailer,
  validateCommitAuthor,
} from '../../src/commit-author.ts'

describe('validateCommitAuthor', () => {
  it.each([
    ['Jane Doe', 'jane@example.com'],
    ['Jörg Müller-Lüdenscheidt', 'joerg@example.com'],
    ['Jane', 'not-an-email-address'],
    ["O'Brien, Pat (Editor)", 'pat+cms@example.com'],
  ])('should accept name %j with email %j', (name, email) => {
    expect(() => validateCommitAuthor({ name, email })).not.toThrow()
  })

  it.each([
    ['empty name', '', 'jane@example.com'],
    ['whitespace-only name', ' \t', 'jane@example.com'],
    ['empty email', 'Jane', ''],
    ['name with <', 'Jane <x', 'jane@example.com'],
    ['name with >', 'Jane > x', 'jane@example.com'],
    ['name with line feed', 'Jane\nCo-authored-by: X', 'jane@example.com'],
    ['email with >', 'Jane', 'jane@example.com>'],
    ['email with carriage return', 'Jane', 'jane@example.com\r'],
    ['email with DEL', 'Jane', 'jane\u007F@example.com'],
  ])('should reject an author with %s', (_description, name, email) => {
    expect(() => validateCommitAuthor({ name, email })).toThrow(
      expect.objectContaining({ code: ErrorCode.BAD_REQUEST }),
    )
  })

  it.each([
    ['missing name', { email: 'jane@example.com' }],
    ['non-string email', { name: 'Jane', email: 42 }],
    ['null instead of an object', null],
    ['a string instead of an object', 'Jane <jane@example.com>'],
  ])(
    'should reject an author with %s passed without type checking',
    (_description, author) => {
      expect(() =>
        validateCommitAuthor(
          author as unknown as Parameters<typeof validateCommitAuthor>[0],
        ),
      ).toThrow(expect.objectContaining({ code: ErrorCode.BAD_REQUEST }))
    },
  )
})

describe('appendCoAuthorTrailer', () => {
  const author = { name: 'Jane Doe', email: 'jane@example.com' }

  it.each([
    ['no body', undefined],
    ['an empty body', ''],
  ])('should return only the trailer for %s', (_description, body) => {
    expect(appendCoAuthorTrailer(body, author)).toBe(
      'Co-authored-by: Jane Doe <jane@example.com>',
    )
  })

  it('should add the trailer as separate paragraph after trailers at the end of the body', () => {
    expect(
      appendCoAuthorTrailer(
        'Details\n\nSigned-off-by: X <x@example.com>',
        author,
      ),
    ).toBe(
      'Details\n\nSigned-off-by: X <x@example.com>\n\nCo-authored-by: Jane Doe <jane@example.com>',
    )
  })

  it('should separate the trailer from the body by a blank line', () => {
    expect(appendCoAuthorTrailer('Details\nmore details', author)).toBe(
      'Details\nmore details\n\nCo-authored-by: Jane Doe <jane@example.com>',
    )
  })
})
