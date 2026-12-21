# 0016. http: `decoder()`, a public API for the formats of an application

[Русская версия](../ru/0016-custom-decoders.md)

- Status: accepted
- Date: 2026-12-03
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

Only the package itself could write a decoder. `Plugin` was exported, but what a plugin does (`parsers`, `rank`,
`formats`) lived in the internal `Extension`, and `.as()` took only the keys of `Formats`. An app that reads YAML,
TOML, MessagePack or its own `application/vnd.company+text` read the body by hand after `.as('text')` or
`.as('arrayBuffer')`. axios offers `transformResponse` and ofetch `parseResponse`: one function for every response,
which chooses by Content-Type itself; ky replaces only the parsing of JSON. The chain of jext already chooses a
decoder by Content-Type, so a format of the app can stand in the same chain. Two more facts: `Hub` keeps one decoder
per `constructor`, so two decoders made from plain objects replace each other; and the core is 4033 bytes min + gzip,
nine bytes under ofetch.

## Decision

- A function `decoder({ name, accepts, read, rank? })` in the subpath `@metapraxis/jext-http/decoder` returns a
  `Plugin`. `accepts(data)` says when a response is in the format, `read(response)` reads it. The plugin is a
  `CustomParser` in the chain under the format `name`, so it works by Content-Type, in `.as(name)` and with
  `.schema()`.
- The default rank is 115: after every built-in decoder (`MediaParser` of the binary plugin is 110) and before
  `TextParser` (120). `rank` puts it earlier, for example before `JsonParser` (10).
- The set of formats is open in the types: `CustomFormat<N, D>` is a feature like `'csv'`, `decoder<'yaml', Config>()`
  returns `Plugin<CustomFormat<'yaml', Config>>`, and `.as()` takes `FormatName<F>` and returns `FormatData<F, K, T>`.
  So `.as('yaml')` compiles only on a client with this plugin and gives `Config`.
- `decoder()` makes a class of its own for each call (`class extends CustomParser`): each format has its own
  constructor, and `Hub` never lets one plugin replace another. `Hub` itself does not change.
- What `accepts` or `read` throws becomes `HttpError('The <name> decoder could not decode the response body')` with
  the thrown error in `cause`: the message names whose decoder failed.

## Consequences

- The core does not grow (4033 bytes); `decoder()` with `CustomParser` adds 0.15 KB to an app that imports it.
- `Format`, `Feature`, `HttpRequest.as()`, `RequestOptions.as` and `Decoding.format` change their types. A call that
  compiled before still compiles; `.as()` now also takes the names of the installed `decoder()` plugins.
- `Extension.formats` is now `string[]`, `Picker` and `Kit` keep formats by any name.
- A new lesson, `36.format.custom`, shows the task with all six tools.

## Alternatives considered

- Opening `Extension` as it is (`{ parsers: [{ decoder: { parse, wrap }, rank, formats }] }`): zero bytes, but the
  user writes our internal names and the plugin breaks with any change of the internal contract; rejected.
- `decoder()` in the core: an easier import, but it eats the whole size margin against ofetch; rejected.
- Declaration merging (`declare module … { interface Formats { yaml: Config } }`, as axios and Vue do): one more step
  for the user and one type for the whole app; rejected.
- Keying `Hub` by plugin name or by instance: a change of the core that costs bytes, while a class per call costs
  none; rejected.
