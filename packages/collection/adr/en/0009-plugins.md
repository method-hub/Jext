# 0009. collection: plugins through `collection.extend({ use })`, the core knows none of them

[Русская версия](../ru/0009-plugins.md)

- Status: accepted
- Date: 2026-12-03
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

Types like `ArrayBuffer`, typed arrays or dates are not needed by every app, but the core would carry them all.
http solved the same problem with plugins in subpath exports and `http.extend({ use })` (http ADRs). Codex PR #27
proposed `collection.extend([plugin])` with a context `{ plugins, inPlace }` passed through every wrapper and a second
type parameter `Installed` on every wrapper, and put `isArrayBuffer` and `toArrayBuffer()` into the core.

## Decision

- `collection.extend({ use: [plugin] })` returns a new `collection`; `collection` itself does not change. It has
  `extend` too, which adds plugins after the installed ones. The same form as `http.extend({ use })`.
- A plugin is an object `{ name, test, wrap, wrapper?, terminals? }`: `test(value)` says whether the value is its own,
  `wrap(value)` returns its wrapper. The extended function asks the plugins in the order of installation, then the
  core. A second plugin with an installed `name` is skipped, as in http.
- The core knows no plugin by name: no type check, no method, no conversion of a plugin type lives in `src/` outside
  the plugin's own folder. Without the plugin a value is wrapped as before (a buffer is an object).
- No context travels the chain: a wrapper keeps one field, the value. A wrapper made inside a chain (`chain`, `pipe`,
  `up`, conversions) knows only the core types; to get a plugin wrapper, pass the value to the extended function.
- A plugin that names its `wrapper` class and its `terminals` is handed to `Failure.adopt`, so a failed chain (ADR
  0006) skips its methods and throws on its raw-value methods.
- The core wraps Array, Number, String, Boolean and Object; everything else is a plugin (Dan, 2026-12-03). `Set` and
  `Map` move out of the core into `@metapraxis/jext-collection/set` and `/map`; without them a set or a map is wrapped
  as an object. `toSet()` and `toMap()` stay in the core and return the raw `Set` and `Map`, ending the chain.
- `transform` and `otherwise` keep the type through the typed `wrap()` of every wrapper instead of `wrapAny`, so a
  plugin wrapper stays itself (`Pipeline` declares `wrap` abstract).
- The third plugin is `@metapraxis/jext-collection/array-buffer`: `ArrayBufferExtensions` with `byteLength`, `slice`,
  `toArray`, and the functions `isArrayBuffer` (also another realm) and `toBytes`.
- Typing: the extended function is the intersection of one call signature per plugin, then the core overloads, so
  `app(buffer)` is `ArrayBufferExtensions` and `app([1])` is `ArrayExtensions<number>`; wrappers get no new type
  parameter. A plugin may give a generic signature (`<A>(value: Set<A>) => SetExtensions<A>`) through the type-only
  `'~call'` field, like `'~features'` of http.

## Consequences

- The core does not grow with plugins (6.00 KB min + gzip; with `set`, `map` and `array-buffer` 6.62 KB), and no hot
  method changed.
- Breaking: `collection(new Set())` is an `ObjectExtensions`, `toSet()` and `toMap()` return raw values.
- A plugin wrapper does not survive a conversion inside a chain; this is documented.
- `Failure.prototype` learns the methods of an installed plugin globally; a method name keeps one meaning across all
  wrappers.
- The aggregator `@metapraxis/jext` does not re-export collection plugins yet: that is the `jext` scope.

## Alternatives considered

- PR #27: a context in every wrapper (an extra field and argument on every step of `map`, `filter`…), a second type
  parameter on every wrapper, plugin names in the core.
- A global registry (`collection.use(plugin)`): one app's plugin changes another library's `collection`.
- `extend([plugin])` without an options object: differs from http and leaves no room for options.
