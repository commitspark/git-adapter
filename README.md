# Introduction

[Commitspark](https://commitspark.com) is a set of tools to manage structured data with Git
through a GraphQL API.

This package provides interfaces that abstract away concrete Git repository storage locations from
the [Commitspark GraphQL API](https://github.com/commitspark/graphql-api) implementation. Use these interfaces
to build a custom Git repository storage that is not already provided by one of the pre-built adapters offered
by Commitspark.

# Adapter Conventions

The following conventions should be applied in adapter implementations:

* **File paths**: In Git repositories, all Commitspark data should be stored under `commitspark/` by default.
    * **Schema storage**: The GraphQL schema file should be stored under `commitspark/schema/schema.graphql`.
    * **Entry storage**: Entries should be stored under `commitspark/entries/`.
* **Entry file type**: Entry data should be stored using YAML files with extension `.yaml`.
* **Entry IDs and subfolders**: The ID of an entry is the path of its file relative to the entry folder, without file
  extension and with `/` as separator, e.g. `blog/2024/hello` for `commitspark/entries/blog/2024/hello.yaml`.
  Subfolders have no meaning beyond being part of the ID; in particular, they do not determine the entry type.
    * **Entry files**: All `.yaml` files in the entry folder and its subfolders at any depth are entries, except for
      files or folders whose name starts with `.` and everything they contain. Symbolic links are not entries.
    * **ID validation**: Adapters must reject invalid entry IDs passed to them, using `validateEntryId()` or
      equivalent rules, so that IDs can never address files outside the entry folder.
    * **Case sensitivity**: Entry IDs are case-sensitive, like paths in Git. Repositories whose IDs differ only in
      case cannot be checked out correctly on case-insensitive file systems.
    * **Nesting depth**: Adapters that cannot support a nesting depth must throw an error instead of ignoring
      entries.
* **Ref resolution**: `getLatestCommitHash()` must resolve a branch name, tag name or full commit hash to a commit
  hash: an annotated tag to the commit it points to, a commit hash to itself. A name that is both a branch name and a
  tag name must resolve to the branch, unlike in Git, so that reads and commits through that name use the same branch.
* **Commit reads**: `getEntryHashes()`, `getEntriesByIds()` and `getSchema()` must return the state of the given
  commit and nothing else, such as uncommitted changes, so that callers can cache results per commit hash
  indefinitely.
* **Entry listing**: `getEntryHashes()` must list every entry file, including files whose name is not a valid entry
  ID, so that callers can report them as invalid repository data. Adapters may return entries in any order; sorting is
  the responsibility of callers.
* **Entry hashes**: The hash returned for an entry should be the Git blob hash of the entry file. Any other hash
  is acceptable as long as hashes are equal exactly if the file content is equal, so that callers can cache content
  per hash and detect changed entries by comparing hashes.
* **Commit precondition**: `createCommit()` must only move the branch to the new commit if the branch still points
  to `parentSha` of the commit draft, and must otherwise throw a `GitAdapterError` with code `CONFLICT`, so that
  callers never write a change onto a state other than the one they validated it against. Adapters should perform
  this check atomically with the branch update. Adapters whose storage does not allow this must check the branch head
  as late as possible and document the remaining limitation.
* **Commit message**: `message` of a commit draft is a single line, and the optional `body` holds further details.
  Adapters should pass both separately to APIs that support it and otherwise separate them with a blank line in the
  Git commit message.
* **Commit author**: If `author` of a commit draft is set, `createCommit()` must record it as the author of the commit
  and keep the identity the adapter commits with as the committer, so that the person who made a change is recorded even
  if they have no access to the repository at the Git provider. Adapters must document how they record the author.
    * **Author fallback**: Adapters whose commit API cannot set the author, or that do not set it, must instead append a
      trailer suitable for their Git provider, with the name and email address of `author`, as the last paragraph of the
      body, separated by a blank line. If `body` is not set, the trailer forms the body.
    * **Author format**: Callers must pass a name and an email address that are not empty and contain neither `<`, `>`
      nor line breaks; adapters are not required to validate them.
* **Schema**: If `schema` of a commit draft is set, `createCommit()` must write it to the schema file in the same
  commit as the entry drafts, so that schema and entries can be changed together, e.g. to rename a field.
* **Dependency**: Adapters should declare `@commitspark/git-adapter` as peer dependency, so that a project installs only
  one copy, shared with the Commitspark GraphQL API, and incompatible versions fail at installation instead of at
  runtime.
* **Errors**: Adapters should throw a `GitAdapterError` with one of the predefined `ErrorCode` values, in particular:
    * `NOT_FOUND`: Unknown ref or commit.
    * `BAD_REQUEST`: Invalid argument, e.g. an invalid entry ID.
    * `BAD_REPOSITORY_DATA`: Missing schema file, or stored file that cannot be read, e.g. an entry file without a YAML
      mapping.
    * `INTERNAL_ERROR`: Failure of the storage or of the adapter setup.
    * `CONFLICT`: See **Commit precondition**.

# License

The code in this repository is licensed under the permissive ISC license (see [LICENSE](LICENSE)).
