# Read a format of your application

[Русская версия](ru.md)

`GET /app.properties` sends the settings of an app as `text/x-java-properties`: one `key=value` per line, `#` starts a
comment. No HTTP client reads this format, so every tab reads it with the same small function and returns the settings
as an object.

<!-- @variants -->

## What differs

- **jext** makes a plugin of the function with `decoder()` from `@metapraxis/jext-http/decoder`: `accepts()` says
  which responses it takes, `read()` how to read them. Installed once with `http.extend({ use: [properties] })`, it
  decodes every response of that client by Content-Type, `.as('properties')` reads any response with it, and
  `.schema()` checks what it returns. A failure in `read()` gives an `HttpError` that names the decoder.
- **axios** takes a `transformResponse` on the instance: it replaces the parsing of axios for every response, whatever
  its Content-Type, and runs on error bodies too.
- **ofetch** takes a `parseResponse` on a request or on `ofetch.create()`; it receives the text of the body and turns the response into JSON
  mode, so the Content-Type is not looked at.
- **fetch**, **ky** and **XMLHttpRequest** read the text and call the function on each request.
