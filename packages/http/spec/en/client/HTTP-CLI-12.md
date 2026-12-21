# HTTP-CLI-12. Groups of requests

[Русская версия](../../ru/client/HTTP-CLI-12.md)

`SHOULD` · `done`

With the queue plugin a client has `all()`, `allSettled()`, `any()` and `race()`: they send a group of requests given
as an array (the results as a tuple) or an object (the results under its keys) and end like the methods of `Promise`.
`all` gives the data of every request or the first error, `allSettled` the result of each, `any` the first success (an
`HttpError` whose `cause` lists the errors when none succeeds), `race` the first result. Once the group has its result,
the requests still running or waiting are cancelled. `limit` and `rate` hold back the group, `signal` and `timeout`
cancel it, `onProgress(done, total)` reports each request that ends. Nothing is thrown; without the plugin the methods
throw an `HttpError` that names it.

Proved by:

- [Unit: Group.run.all](../../../tests/Unit/Delivery/Group/Group.run.all.test.ts)
- [Unit: Group.run.all.object](../../../tests/Unit/Delivery/Group/Group.run.all.object.test.ts)
- [Unit: Group.run.all.error](../../../tests/Unit/Delivery/Group/Group.run.all.error.test.ts)
- [Unit: Group.run.allSettled](../../../tests/Unit/Delivery/Group/Group.run.allSettled.test.ts)
- [Unit: Group.run.any](../../../tests/Unit/Delivery/Group/Group.run.any.test.ts)
- [Unit: Group.run.any.failed](../../../tests/Unit/Delivery/Group/Group.run.any.failed.test.ts)
- [Unit: Group.run.race](../../../tests/Unit/Delivery/Group/Group.run.race.test.ts)
- [Unit: Group.run.empty](../../../tests/Unit/Delivery/Group/Group.run.empty.test.ts)
- [Unit: Group.run.limit](../../../tests/Unit/Delivery/Group/Group.run.limit.test.ts)
- [Unit: Group.run.signal](../../../tests/Unit/Delivery/Group/Group.run.signal.test.ts)
- [Unit: Group.run.timeout](../../../tests/Unit/Delivery/Group/Group.run.timeout.test.ts)
- [Unit: Group.run.progress](../../../tests/Unit/Delivery/Group/Group.run.progress.test.ts)
- [Unit: Queue.hold.task](../../../tests/Unit/Delivery/Queue/Queue.hold.task.test.ts)
- [Unit: Http.extend.use.types.queue.group](../../../tests/Unit/Http/Http.extend.use.types.queue.group.test.ts)
- [Feature: Http.all](../../../tests/Feature/Http/Http.all.test.ts)
- [Feature: Http.all.error](../../../tests/Feature/Http/Http.all.error.test.ts)
- [Feature: Http.all.timeout](../../../tests/Feature/Http/Http.all.timeout.test.ts)
- [Feature: Http.all.missing](../../../tests/Feature/Http/Http.all.missing.test.ts)
- [Feature: Http.allSettled](../../../tests/Feature/Http/Http.allSettled.test.ts)
- [Feature: Http.any](../../../tests/Feature/Http/Http.any.test.ts)
- [Feature: Http.race](../../../tests/Feature/Http/Http.race.test.ts)
- lesson [65.parallel.limit](../../../examples/65.parallel.limit/en.md)
