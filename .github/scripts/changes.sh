#!/usr/bin/env bash
# Decides which parts of CI and of the docs build a change needs, so a change to the docs does not run the tests and
# a change to one package does not test the others. Used by main.yml and docs.yml (job `changes`).
#
# Usage: changes.sh <base sha> <head sha> >> "$GITHUB_OUTPUT"
# Prints key=value lines:
#   code=true|false        lint, typecheck, tests, browser tests and the package builds are needed
#   docs=true|false        the documentation site has to be built
#   skip=<names>           packages whose tests can be skipped (space-separated: http collection)
#   playwright=<version>   the Playwright version of package-lock.json, for the browser image of the same version
# An unknown base (a new branch, a forced push, a manual run) counts as "everything changed".
# How it fits into CI: .github/docs/en/RELEASING.md
set -euo pipefail

base="${1:-}"
head="${2:-HEAD}"

if [[ -z "$base" || "$base" =~ ^0+$ ]] || ! git cat-file -e "${base}^{commit}" 2>/dev/null; then
  everything=true
  files=''
else
  everything=false
  files="$(git diff --name-only "$base" "$head")"
fi

# changed <regex>: whether any changed file matches
changed() {
  [[ "$everything" == true ]] || grep -qE "$1" <<<"$files"
}

# Code files: everything but Markdown and the docs and ADR folders of the packages
code_files="$(grep -vE '\.md$|^packages/[^/]+/(docs|adr)/' <<<"$files" || true)"

# changed_code <regex>: whether any changed code file matches
changed_code() {
  [[ "$everything" == true ]] || grep -qE "$1" <<<"$code_files"
}

# Files every package depends on: dependencies, the shared configs, the root tests and their environment, CI itself
shared='^(package(-lock)?\.json|tsconfig\.json|vitest(\.browser)?\.config\.ts|eslint\.config\.cjs|\.prettierrc\.cjs|tests/|\.github/workflows/|\.github/scripts/)'

all=false
changed "$shared" && all=true

http=$all
collection=$all
jext=$all
changed_code '^packages/http/' && http=true
changed_code '^packages/collection/' && collection=true
changed_code '^packages/jext/' && jext=true

code=false
[[ "$http" == true || "$collection" == true || "$jext" == true ]] && code=true

# The site is built from the repository docs, the package readmes, docs, ADRs and lessons, and from the JSDoc of the
# sources (the API reference)
docs=$all
changed '^(website/|\.github/docs/|README\.md|CONTRIBUTING\.md|packages/[^/]+/(index\.ts|src/|README\.md|RUADME\.md|docs/|adr/|examples/))' &&
  docs=true

# http and collection do not import each other; jext has no tests of its own, the root tests cover it
skip=''
[[ "$http" == true ]] || skip+=' http'
[[ "$collection" == true ]] || skip+=' collection'

echo "code=$code"
echo "docs=$docs"
echo "skip=${skip# }"
echo "playwright=$(jq -r '.packages["node_modules/playwright"].version' package-lock.json)"
