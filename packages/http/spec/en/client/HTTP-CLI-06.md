# HTTP-CLI-06. Plugins through `use`

[Русская версия](../../ru/client/HTTP-CLI-06.md)

`MUST` · `planned`

`extend({ use: [plugins] })` adds features to a client, and the types of the client and of its requests follow the
plugins: a method of a plugin that is not used does not compile.
