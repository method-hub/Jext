# Read NDJSON lines as they arrive

[Русская версия](ru.md)

`GET /logs` writes a build log as `application/x-ndjson`: one JSON object per line, with a pause between lines, the
way a server writes a log, an export or the output of a model while it runs. Every tab reads each line as soon as it
arrives and returns `level: message` of every line.

<!-- @variants -->

## What differs

- **jext** installs the `ndjson` plugin on its client, `http.extend({ use: [ndjson] })` from
  `@metapraxis/jext-http/ndjson`: the core reads JSON and text, and without it `http.ndjson()` is not in the types.
- **jext** reads the stream with `for await` over `http.ndjson<Log>(url)`: each value is a parsed line, a line that
  is not JSON or a dropped connection throws an `HttpError` from the loop, and `break` closes the connection. The
  stream has the chain of `http.sse()`: `.body()` makes it a POST, `.signal()` stops it.
- **fetch**, **ky** and **ofetch** give the body as a stream; the lesson splits it into lines with a hand-written
  reader and calls `JSON.parse` for each one. ofetch needs `responseType: 'stream'`.
- **axios** gives a stream in a browser only through its fetch adapter (`adapter: 'fetch'`, `responseType: 'stream'`).
- **XMLHttpRequest** has no stream: `responseText` grows while the response arrives, and each `onprogress` parses the
  lines that are complete.
- To read the whole response as one array instead, see [Read NDJSON lines](../32.format.ndjson/en.md).
