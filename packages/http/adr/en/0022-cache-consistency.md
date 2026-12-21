# 0022. http: what the cache stores, what it drops and the first response

[Русская версия](../ru/0022-cache-consistency.md)

- Status: accepted
- Date: 2026-12-03
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

The Codex review found four gaps in the cache plugin of ADR 0018:

- A02: a GET sent before a POST could answer after it and store the old data again.
- D05/D06: a POST, PUT, PATCH or DELETE sent as a `Request` object or with a progress listener did not drop the cache,
  and in a browser a relative stored URL and the absolute URL of a `Request` never matched.
- D07: a `200` with `Cache-Control: no-store` was not stored, but the old entry stayed and kept answering.
- D14: even the first response was a copy built from memory, so it lost `url` and `redirected`.

Dan decided: a `200` with `no-store` deletes the entry, and a refresh that fails keeps it; the first caller gets the
real response; copies from memory have no `url` or `redirected`, and the docs say so without spoofing the properties.

## Decision

- A change drops the cache however it is sent: as a string or a `Request` object, with progress listeners or without.
  Paths are resolved against the page (`location.href`) when there is one, so relative and absolute URLs meet.
- `Store` has a generation, bumped by every drop and by `clearCache()`. A GET remembers it when it starts and stores its
  response only if it has not changed.
- A `200` with `no-store` deletes the stored entry of its key. A failed refresh (an error status, a lost connection)
  keeps it.
- The first caller gets the real `Response`; the store keeps a clone of its body. Answers from memory are new
  `Response` objects without `url` and `redirected`: `docs/{en,ru}/cache.md` lists this in "What this cache does not
  do".

## Consequences

- HTTP-REL-07 changes: a `no-store` response now deletes the entry. HTTP-REL-12 and HTTP-REL-13 are new.
- The cache plugin grows by a few dozen bytes; the core does not change.
- A GET that loses a race with a change is sent again on the next call, which is the intended cost.

## Alternatives considered

- Key the generation per path: more code for a race that is rare; dropping is already per path.
- Set `url` and `redirected` on copies with `Object.defineProperty`: a response that looks real but is not, and it
  breaks on engines where the properties are not configurable.
- Keep the old entry on `no-store`: the server said the data must not be kept, and the old copy may be the reason.
