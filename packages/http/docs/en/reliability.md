# Timeouts and retries: `.timeout()`, `.retry()`

[Русская версия](../ru/reliability.md)

`fetch` has no timeout: a hung server keeps the request open forever. A 503 or a dropped connection is usually gone
a moment later. On React Native, timeout and retry signal merging uses `AbortSignal.any`, which requires React Native 0.88 or newer (the Hermes version that ships it); on older React Native/Hermes these features throw a `TypeError`. `.timeout(ms)` ends an attempt that takes too long, `.retry()` repeats a failed one. The timeout is in
the core; the retries are the retry plugin ([ADR 0024](../../adr/en/0024-retry-plugin.md)).

```ts
import { http } from '@metapraxis/jext-http';
import { retry } from '@metapraxis/jext-http/retry';

const api = http.extend({ use: [retry] });

await api.get('/api/report').timeout(5000).retry(2);
await api.get('/api/report', { timeout: 5000, retry: 2 }); // the same request
await api.get('/api/report').retry({ limit: 3, statuses: [503], delay: 1000 }); // only 503, waits 1 s, 2 s, 4 s
```

Without the plugin a request is sent once and the core has no retry code; `.retry()` is not in its type, and a `retry`
passed from JavaScript fails the request unsent with `No plugin adds "retry": install it with
http.extend({ use: [plugin] })`.

## The files and what each one does

| File | Kind | What it does | Who uses it |
| --- | --- | --- | --- |
| `src/Delivery/Delivery.ts` | class, static, core | `send({ url, init }, timeout, transport)`: sends one attempt through the transport the client picked (`fetch`, or the one of the progress plugin, see [Transports and progress](progress.md#transports-and-progress-onuploadprogress-ondownloadprogress)) with its timeout. Without a timeout it returns the promise of the transport as it is, with no timer. `errorName(error)` reads the name of an error from any realm. | `Http.transmit()`, `Retrying` |
| `plugins/retry.ts` | plugin | `retry`: the `Extension` whose part `retry(request, retry, transport)` calls `Retrying.send()`. | `http.extend({ use: [retry] })` |
| `src/Delivery/Abort.ts` | class, static | `reason(signal)`: the reason of an aborted signal, or an `AbortError` when it is not an object; shared by `Retrying`, `Inflight` and `XhrTransport` | the retry, dedupe and progress plugins |
| `src/Delivery/Retrying.ts` | class, static, plugin | `send({ url, init }, retry, transport)`: sends each attempt through the transport `Http` gives (the one of the client wrapped with the timeout) and repeats failed attempts while the policy allows. Resolves with the last `Response`, rejects with the last error. | `Kit.part('retry')` |
| `src/Delivery/RetryPolicy.ts` | class, plugin | Built per request from `retry` and the method. `retries(attempt, response)` and `recovers(attempt, error)` say whether to repeat, `wait(attempt, response)` how long to wait. | `Retrying` |
| `src/Contract/RetryOptions.ts` | interface, type | `RetryOptions { limit, methods?, statuses?, delay? }` and `Retry = number \| RetryOptions`. | `.retry()`, `ClientOptions` |
| `src/Contract/DeliveryOptions.ts` | interface | `{ timeout?, retry? }`. | `SendOptions`, `ClientOptions` |
| `src/Contract/SendOptions.ts` | interface | `Decoding & DeliveryOptions`: the third argument of `send()`, `{ format, schema, timeout, retry }`. | `Sender`, `Http`, `FluentRequest` |

## Classes

```mermaid
classDiagram
    direction LR

    class Http {
        +send(url, init, options) Promise~Result~
        -transmit(request, options) Promise~Response~
        -timedOut(cause, timeout, signal)$ string or null
    }

    class Delivery {
        +send(request, timeout, transport)$ Promise~Response~
        +errorName(error)$ unknown
        -signal(signal, timeout)$ AbortSignal
    }

    class Kit {
        +part(key, feature) part
    }

    class Retrying {
        +send(request, retry, transport)$ Promise~Response~
        -attempt(plan, number)$ Promise~Response~
        -sleep(ms, signal)$ Promise~void~
        -reason(signal)$ Error
    }

    class RetryPolicy {
        -number limit
        -boolean allowed
        -number[] statuses
        -number delay
        +retries(attempt, response) boolean
        +recovers(attempt, error) boolean
        +wait(attempt, response) number
        -allows(attempt) boolean
        -after(header)$ number or null
    }

    class SendOptions {
        <<interface>>
        format: Format
        schema: StandardSchema
        timeout: number
        retry: Retry
    }

    class RetryOptions {
        <<interface>>
        limit: number
        methods: string[]
        statuses: number[]
        delay: number
    }

    Http ..> SendOptions
    Http ..> Delivery : one attempt, its timeout
    Http ..> Kit : retry set
    Kit ..> Retrying : the retry plugin
    Retrying ..> Delivery : each attempt
    Retrying ..> RetryPolicy : one per request
    RetryPolicy ..> RetryOptions
    RetryPolicy ..> Delivery : errorName
```

## The life of a repeated request

```mermaid
sequenceDiagram
    participant H as Http
    participant R as Retrying
    participant P as RetryPolicy
    participant D as Delivery
    participant F as fetch

    H->>R: kit.part('retry')(request, 2, timed transport)
    R->>P: new RetryPolicy(2, 'GET')
    R->>D: attempt 1
    D->>F: signal = any(caller, timeout(5000))
    F-->>R: 503
    R->>P: retries(1, response)
    P-->>R: true
    R->>R: response.body.cancel()
    R->>P: wait(1, response)
    P-->>R: 300 ms (or Retry-After)
    R->>R: sleep(300), the caller's signal can stop it
    R->>D: attempt 2
    D->>F: a new timeout(5000)
    F-->>R: 200
    R->>P: retries(2, response)
    P-->>R: false
    R-->>H: Response 200
    Note over H: decoded as usual: Root or Picker, then the schema
```

## How `RetryPolicy` decides

```mermaid
flowchart TD
    A["attempt N ended"] --> R{got a response?}
    R -->|yes| S{"status in statuses?<br/>408 429 500 502 503 504"}
    R -->|no| E{"error is TimeoutError<br/>or AbortError?"}
    E -->|yes| X["reject: no repeat"]
    E -->|"no: network error"| M
    S -->|no| OK["resolve with this response"]
    S -->|yes| M{"method in methods?<br/>GET HEAD PUT DELETE OPTIONS"}
    M -->|no| L["give up: last response or error"]
    M -->|yes| N{"N <= limit?"}
    N -->|no| L
    N -->|yes| W["wait: Retry-After or delay × 2^(N-1)"]
    W --> A2["attempt N + 1"]
```

| Option | Default | Meaning |
| --- | --- | --- |
| `limit` | `0` (no retries) | how many times to repeat after the first attempt; `retry(2)` sends at most 3 requests |
| `methods` | `GET`, `HEAD`, `PUT`, `DELETE`, `OPTIONS` | the methods that may be repeated, in any case; POST and PATCH are not idempotent |
| `statuses` | `408`, `429`, `500`, `502`, `503`, `504` | the statuses that are repeated; a network error is always repeated, a timeout or an abort never |
| `delay` | `300` | the wait before the first repeat in ms, doubled before each next one |

## Waits: backoff and `Retry-After`

| Attempt that failed | `delay: 300` | `delay: 1000` | `Retry-After: 2` | `Retry-After: <date 5 s ahead>` |
| --- | --- | --- | --- | --- |
| 1 | 300 ms | 1000 ms | 2000 ms | 5000 ms |
| 2 | 600 ms | 2000 ms | 2000 ms | until that date |
| 3 | 1200 ms | 4000 ms | 2000 ms | until that date |

`Retry-After` is read from the response that is repeated, as a number of seconds or an HTTP date. A date in the
past means no wait; a negative number or a value that is neither is invalid, and the delay is used. A network
error has no response, so it always uses the delay. A `Retry-After` longer than 60 seconds is not waited for: the
attempt is not repeated and its response (the 503 or 429) is the result at once, so a proxy that says "come back
tomorrow" does not freeze the request ([ADR 0032](../../adr/en/0032-retry-after-ceiling.md)); an app that wants to wait
longer reads the header from `error.response` and schedules the repeat itself. A backoff longer than a timer holds
(2^31 − 1 ms, about 24.8 days) is not waited for either ([ADR 0023](../../adr/en/0023-timeouts-retries-requests.md)): a
timer given more fires at once, so without this check it would be a repeat after 1 ms.

## Timeout: one per attempt

```ts
signal = caller's signal ? AbortSignal.any([caller's signal, AbortSignal.timeout(ms)]) : AbortSignal.timeout(ms);
```

- Each attempt gets a new `AbortSignal.timeout(ms)`, so `timeout(5000).retry(2)` can take up to 15 s plus the
  waits. The waits are not part of the timeout.
- A timed out attempt is not repeated: a server that hung once will most likely hang again.
- The caller's `.signal()` still works: it stops the current attempt and the wait before the next one, and the
  result is an `HttpError` with an `AbortError` in `cause`. An aborted request is never repeated, whatever the reason
  of the abort: `controller.abort('user-cancel')` rejects `fetch` with the string itself, which has no name to
  check, so `Retrying` looks at the signal of the caller, not at the error. With a string reason `cause` is the
  string.
- The attempt ends when its signal aborts even if the transport does not listen to it: `Delivery.send()` races the
  transport against the signal, so a `fetch` of the app that ignores the signal and never settles still gives the
  timeout error on time (or the caller's abort).
- Without a timeout (`0` or none) `init` reaches `fetch` unchanged.
- A `Request` object given to `send()` keeps its own signal: when `init` has none, the timer joins the signal of the
  `Request` instead of replacing it, so aborting the `Request` stops the attempt and the waits
  ([ADR 0020](../../adr/en/0020-isolation-and-cancellation.md)).
- A `Request` object is cloned for every attempt, so a repeat sends its body again. The price: while attempts are
  left, the original keeps a copy of the body; for a body from a `ReadableStream` that is the whole stream in memory.
- A request whose body (`.body()`) is a `ReadableStream` is sent once, whatever `.retry()` says: the first attempt
  reads the stream, and a repeat would only fail with `TypeError: body already used`. Its first response is the
  result.
- The timeout goes on while the body is read. When it fires there, the message is the same as before the headers,
  `The request timed out after N ms`, but `status` (200), `response` and the `TimeoutError` in `cause` stay: the server
  did answer. A body that is not valid JSON still gives `The response body could not be decoded`.
- **A timeout for the whole request**, retries and waits included, is a signal of the caller:
  `.timeout(5000).retry(3).signal(AbortSignal.timeout(30_000))`. When it fires, the message is
  `The request timed out` without a number: `Http.timedOut()` names the milliseconds only when the timeout of an
  attempt ended the request, and it knows that because the signal of the caller is not aborted.

## What the caller gets

| What happened | `data` | `error.status` | `error.message` | `error.cause` |
| --- | --- | --- | --- | --- |
| a repeat succeeded | the data | no error | | |
| every attempt got 503 | `null` | `503` | `503 Service Unavailable` | — (`error.data` is the body of the last 503) |
| every attempt got a network error | `null` | `0` | `The request got no response` | the last `TypeError` |
| an attempt timed out | `null` | `0` | `The request timed out after 5000 ms` | `DOMException` `TimeoutError` |
| an attempt timed out while the body was read | `null` | `200` (`error.response` is the response) | `The request timed out after 5000 ms` | `DOMException` `TimeoutError` |
| the caller's `AbortSignal.timeout()` fired | `null` | `0` | `The request timed out` | `DOMException` `TimeoutError` |
| the caller aborted, during an attempt or a wait | `null` | `0` | `The request got no response` | `DOMException` `AbortError` |
| a POST got 503 | `null` | `503` | `503 Service Unavailable` | — (sent once) |
| a request with a `ReadableStream` body got 503, `methods: ['POST']` | `null` | `503` | `503 Service Unavailable` | — (sent once) |

The body of a response that is repeated is cancelled, so its connection is released. Only the last response is
decoded.

## Step by step

`http.get<User>('/users/1').timeout(1000).retry(2)`, and the server answers 503, then nothing for 2 s.

| Step | What happens |
| --- | --- |
| 1 | `FluentRequest` sends `{ timeout: 1000, retry: 2 }` to `Http.send()` |
| 2 | `Http.transmit()` wraps the transport with `Delivery.send(…, 1000, transport)` and calls `Kit.part('retry')`; the plugin's `Retrying` builds `RetryPolicy(2, 'GET')`: `limit 2`, GET allowed |
| 3 | attempt 1 with `AbortSignal.timeout(1000)`: 503 |
| 4 | `retries(1, 503)` is true; the body is cancelled; `wait(1)` is 300 ms |
| 5 | attempt 2 with a new `AbortSignal.timeout(1000)`: no answer, after 1 s `fetch` rejects with `TimeoutError` |
| 6 | `recovers(2, TimeoutError)` is false: `Retrying` rejects |
| 7 | `Http` returns `{ data: null, error: HttpError('The request timed out after 1000 ms', status 0) }` |

## Where it is tested

| What | Tests |
| --- | --- |
| `RetryPolicy` | `tests/Unit/Delivery/RetryPolicy/`: each retried status, other statuses, the limit, POST and PATCH, idempotent methods, custom methods and statuses, disabled (`0`, none, negative), network errors, timeout and abort, a POST network error, backoff, `Retry-After` in seconds, as a date, in the past, invalid, no response |
| `Delivery` | `tests/Unit/Delivery/Delivery/`: one call without a timeout, the response as it is, timeout, the caller's abort before the timeout, the abort of a `Request` before the timeout, the transports |
| `Retrying` | `tests/Unit/Delivery/Retrying/`: retried statuses, exhausted retries, network error, exhausted network errors, POST not repeated, the method and the body of a `Request`, the 300 ms wait and `Retry-After` (fake timers), abort during the wait and before it, timeout not repeated, a new signal per attempt, the body of a repeated response released, progress of every attempt |
| `Kit.part` | `tests/Unit/Root/Kit/Kit.part.plugin`, `Kit.part.missing` |
| `Http.send` | `tests/Unit/Http/Http.send.timeout`, `Http.send.retry`, `Http.send.retry.exhausted` |
| `FluentRequest` | `tests/Unit/Request/FluentRequest/FluentRequest.timeout.*`, `FluentRequest.retry`: what reaches `send()`, the original unchanged, options = chain, `body()` kept after them, the type of `retry()` |
| `http` against a local server | `tests/Feature/Http/Http.retry`, `Http.retry.missing` (the error without the plugin), `Http.retry.post`, `Http.timeout`, `Http.timeout.signal.request` (the signal of a `Request` with a client timeout) |
| over the wire | `tests/Integration/Http/Http.get.timeout`, `Http.get.retry`, `Http.get.retry.retry-after` |
