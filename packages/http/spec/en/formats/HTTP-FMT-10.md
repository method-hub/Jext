# HTTP-FMT-10. The raw response

[Русская версия](../../ru/formats/HTTP-FMT-10.md)

`SHOULD` · `done`

`.as('response')`, in the core, gives the 2xx `Response` as `data` with its body not read, typed `Response`; an error
body is still decoded into `error.data`.

Proved by:

- [Unit: Kit.pick.response](../../../tests/Unit/Root/Kit/Kit.pick.response.test.ts)
- [Unit: Http.as.types.response](../../../tests/Unit/Http/Http.as.types.response.test.ts)
- [Feature: Http.as.response](../../../tests/Feature/Http/Http.as.response.test.ts)
- [Feature: Http.as.response.error](../../../tests/Feature/Http/Http.as.response.error.test.ts)
