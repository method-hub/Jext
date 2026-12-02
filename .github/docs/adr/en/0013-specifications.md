# 0013. Every package has a specification: numbered requirements with a status and their proof

[Русская версия](../ru/0013-specifications.md)

- Status: accepted
- Date: 2026-12-02
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

The README says how to use a package, `ARCHITECTURE.md` how it is built and the ADRs why. Nothing says what a package
must be able to do, so there is no list to check a change against, no place for agreed work that is not built yet,
and the goal of the project (faster and smaller than the competitors, easier to use) lives only in `AGENTS.md`.

## Decision

- Every package has `packages/<pkg>/spec/{en,ru}/`: a folder per area (for http: `requests/`, `formats/`,
  `streams/`…) with a `README.md` index, and a file per requirement named by its id (`formats/HTTP-FMT-03.md`), so a
  requirement has its own link and history. The top `README.md` lists the areas. Requirements for every package live in `.github/docs/spec/{en,ru}/`.
  English is canonical, like ADRs ([0012](0012-bilingual-adr-owner-and-agent.md)).
- A requirement has an id `<PKG>-<AREA>-NN` (`HTTP-REQ-01`, `JEXT-GOAL-02`) that never changes, a level `MUST` or
  `SHOULD`, a status `done` or `planned`, and links to the tests or lessons that prove a `done` one.
- New behaviour starts as a requirement; a change that breaks a `done` requirement is a decision and needs an ADR. The
  requirement, the tests and the docs change in the same pull request.
- `npm run docs:check` requires the specification of every package on the site in both languages, and the site shows
  it under `/dev/<pkg>/spec/` and `/dev/repo/spec/`.

## Consequences

Agents and contributors get one list of what is promised and what is planned, and a reviewer can check a pull request
against it. A specification is one more document to keep in step: a requirement that changes without its tests or
docs is a review failure. `collection` gets its specification with its redesign.

## Alternatives considered

- Requirements in the README: mixes "how to use" with "what is promised", and the README is what users read.
- One specification file per package: hard to read and to review once the package grows.
- Issues or a tracker instead of files: not next to the code, not versioned with it, and not on the site.
