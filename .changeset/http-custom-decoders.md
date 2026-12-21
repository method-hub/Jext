---
'@metapraxis/jext-http': minor
---

`decoder({ name, accepts, read })` from `@metapraxis/jext-http/decoder` adds a format of your app (YAML, TOML, your own Content-Type) to the decoder chain: chosen by Content-Type, by name with `.as(name)` and typed by the plugin, checked by `.schema()`.
