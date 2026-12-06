# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- Recommend that adapters declare this package as peer dependency, so that a project installs only one copy and
  incompatible versions fail at installation instead of at runtime

## [2.0.0-beta.10] - 2026-12-03

### Added

- Add optional `author` to `CommitDraft`, so that adapters can record the person who made a change as commit author,
  e.g. a user of an editing application who has no access to the repository at the Git provider; adapters that cannot or
  do not set the author append a trailer to the body instead

## [2.0.0-beta.9] - 2026-12-02

### Changed

- Require entry hashes to differ if the content of the entry file differs, so that callers can detect changed entries
  by comparing hashes; the Git blob hash returned by all known adapters already satisfies this

## [2.0.0-beta.8] - 2026-11-26

### Changed

- Require adapters to report a missing schema file with `BAD_REPOSITORY_DATA` instead of `NOT_FOUND`, so that callers
  can tell an incomplete repository from an unknown ref or commit

## [2.0.0-beta.7] - 2026-11-26

### Changed

- Require adapters to resolve a name that is both a branch name and a tag name to the branch in
  `getLatestCommitHash()`, so that reads and commits through that name use the same branch for every adapter

## [2.0.0-beta.6] - 2026-11-26

### Added

- Add error code `BAD_REPOSITORY_DATA` for stored files that cannot be read, so that callers report such files as
  invalid repository data with the same code for every adapter

### Changed

- Require adapters to resolve commit hashes as `ref` in `getLatestCommitHash()` and to return only the state of the
  given commit from reads, so that callers can read further pages from the same commit and cache results by commit
  hash
- Require adapters to list entry files with invalid names and to use error codes `NOT_FOUND`, `BAD_REQUEST` and
  `INTERNAL_ERROR` as specified in the README, so that callers handle these cases the same way for every adapter

## [2.0.0-beta.5] - 2026-11-16

### Added

- Add optional field `schema` to `CommitDraft`, which adapters must write to the schema file in the same commit as the
  entries, so that schema and entries can be changed together, e.g. to rename a field

## [2.0.0-beta.4] - 2026-11-11

### Added

- Add optional field `body` to `CommitDraft` for details of a change, and define `message` as a single line; adapters
  should pass both separately to APIs that support it and otherwise separate them with a blank line

## [2.0.0-beta.3] - 2026-10-14

### Changed

- Make `parentSha` of `CommitDraft` required and define the commit precondition: adapters must only move the branch
  to the new commit if it still points to `parentSha`, and must otherwise throw a `GitAdapterError` with code
  `CONFLICT`

## [2.0.0-beta.2] - 2026-10-09

### Added

- Add function `validateEntryId()` that adapters and callers can use to reject invalid entry IDs
- Add function `isHiddenPath()` to identify hidden files and folders, which are not entries

### Changed

- Permit `/` in entry IDs, mapping each ID to a file in a subfolder of the entry folder; document the adapter
  conventions for entry files in subfolders
- Publish separate type declarations for the ESM and CJS builds and reference them per condition in `exports` of
  `package.json`, so that TypeScript projects that import this package from ESM code with `moduleResolution` set to
  `node16` or `nodenext` receive correct types. Type declarations are no longer located in `dist/types`.

### Removed

- Remove field `referencedBy` from `EntryMetadata`, as incoming references are no longer stored in entries
- Remove constant `ENTRY_ID_INVALID_CHARACTERS`; use `validateEntryId()` instead

## [2.0.0-beta.1] - 2026-09-24

### Changed

- Replace `getEntries` with `getEntryHashes` and `getEntriesByIds` so that callers can cache entry content by hash
  and retrieve only changed entries

## [1.0.0] - 2026-02-27

- Re-release as 1.0.0 without changes

## [0.30.0] - 2026-02-26

### Changed

- Rename commit result field to `commitHash` to better represent actual data returned

## [0.20.1] - 2026-02-19

### Fixed

- Fix incorrect ESM build configuration leading to broken build output

## [0.20.0] - 2025-11-08

### Added

- Add error codes and error class for exposing typical error cases without revealing implementation details

### Changed

- Refactor library packaging to support ESM and CJS
- Upgrade dependencies

### Removed

- Remove definitions that should be implementation details and document these as conventions instead

## [0.13.0] - 2024-08-17

### Changed

- Change model field name to be use case agnostic

## [0.12.0] - 2024-08-17

### Changed

- Change model and interface names to be use case agnostic
- Update dependencies

## [0.11.0] - 2024-06-14

### Added

- Metadata field to allow tracking incoming references to an entry
- Regex to check entry IDs for invalid characters

### Changed

- Content entry data is now optional to support cases where no data is needed

## [0.10.0] - 2023-12-12

### Changed

- Reduce number of files included in NPM package

## [0.9.0] - 2023-12-12

### Changed

- Change folder defaults to common base folder `commitspark`
- Add eslint

### Fixed

- Fix build process to include only relevant files

## [0.8.0] - 2023-05-12

### Changed

- Rename organization

## [0.7.0] - 2023-04-28

### Changed

- Replace model classes with interfaces to prevent polluting data objects with prototype function

## [0.6.0] - 2022-12-13

### Changed

- Change constants to support file path and entries folder path as repository options

## [0.5.0] - 2022-11-01

### Changed

- Move NPM package to organization namespace

## [0.4.0] - 2022-10-25

### Changed

- Change repository options setter to async
- Clarify that content read operations use commit hash instead of ref

## [0.3.1] - 2022-10-05

### Fixed

- Fix NPM package content

## [0.3.0] - 2022-10-05

### Fixed

- Fix insufficient type definitions exposed by strict types
- Fix errors when using code as NPM package

## [0.2.0] - 2022-10-05

### Added

- Initial release
