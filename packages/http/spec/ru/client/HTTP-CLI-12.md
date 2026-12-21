# HTTP-CLI-12. Группы запросов

[English version](../../en/client/HTTP-CLI-12.md)

`SHOULD` · `сделано`

С плагином queue у клиента есть `all()`, `allSettled()`, `any()` и `race()`: они отправляют группу запросов, заданную
массивом (результаты кортежем) или объектом (результаты под его ключами), и заканчивают её как методы `Promise`. `all`
даёт данные всех запросов или первую ошибку, `allSettled` результат каждого, `any` первый успех (`HttpError`, в `cause`
которой список ошибок, если успеха нет), `race` первый результат. Когда у группы есть результат, запросы, которые ещё
идут или ждут, отменяются. `limit` и `rate` придерживают группу, `signal` и `timeout` отменяют её, `onProgress(done,
total)` сообщает о каждом закончившемся запросе. Ничего не бросается; без плагина методы бросают `HttpError` с его именем.

Проверяют:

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
- урок [65.parallel.limit](../../../examples/65.parallel.limit/ru.md)
