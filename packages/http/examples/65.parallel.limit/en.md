# Load several users, two at a time

[Русская версия](ru.md)

A page needs four users, and the API allows two requests at once. Every tab loads them with no more than two in flight
and returns their names: `['Alice Moreau', 'Bob Tanaka', 'Chloé Petrova', 'Dmitri Okafor']`, in the order of the ids.

<!-- @variants -->

## What differs

- **jext** installs the `queue` plugin, `http.extend({ use: [queue] })` from `@metapraxis/jext-http/queue`: it adds
  `api.all()`, `api.allSettled()`, `api.any()` and `api.race()`, named like the methods of `Promise`. `api.all(requests,
{ limit: 2 })` sends the requests two at a time and resolves with `{ data, error }`: the data as a tuple in the order
  of the requests (an object of requests gives an object), or the first error. The first error cancels the requests
  still running or waiting. `rate`, `signal`, `timeout` and `onProgress` are options of the group too.
- **fetch**, **XMLHttpRequest**, **axios**, **ky** and **ofetch** have no limit for a group of requests: a small pool
  of workers does it by hand (or `p-limit`), and an `AbortController` cancels the rest after an error.
