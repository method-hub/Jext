# 0016. http: `decoder()`, публичный API для форматов приложения

[English version](../en/0016-custom-decoders.md)

- Статус: принято
- Дата: 2026-12-03
- Ответственный: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Агент: Claude (Claude Code)

## Контекст

Декодер мог написать только сам пакет. `Plugin` был экспортирован, но то, что делает плагин (`parsers`, `rank`,
`formats`), лежало во внутреннем `Extension`, а `.as()` принимал только ключи `Formats`. Приложение, которое читает
YAML, TOML, MessagePack или свой `application/vnd.company+text`, читало тело руками после `.as('text')` или
`.as('arrayBuffer')`. У axios есть `transformResponse`, у ofetch `parseResponse`: одна функция на все ответы, которая
сама выбирает по Content-Type; ky заменяет только разбор JSON. Цепочка jext уже выбирает декодер по Content-Type, так
что формат приложения может встать в ту же цепочку. Ещё два факта: `Hub` хранит один декодер на `constructor`, поэтому
два декодера из простых объектов затирают друг друга; ядро весит 4033 байта min + gzip, на девять байт меньше ofetch.

## Решение

- Функция `decoder({ name, accepts, read, rank? })` в подпути `@metapraxis/jext-http/decoder` возвращает `Plugin`.
  `accepts(data)` говорит, когда ответ в этом формате, `read(response)` читает его. Плагин это `CustomParser` в
  цепочке под форматом `name`, поэтому он работает по Content-Type, в `.as(name)` и со `.schema()`.
- Ранг по умолчанию 115: после всех встроенных декодеров (`MediaParser` плагина binary имеет 110) и раньше
  `TextParser` (120). `rank` ставит его раньше, например перед `JsonParser` (10).
- Набор форматов в типах открыт: `CustomFormat<N, D>` это возможность, как `'csv'`, `decoder<'yaml', Config>()`
  возвращает `Plugin<CustomFormat<'yaml', Config>>`, а `.as()` принимает `FormatName<F>` и возвращает
  `FormatData<F, K, T>`. Так `.as('yaml')` компилируется только на клиенте с этим плагином и даёт `Config`.
- `decoder()` создаёт свой класс на каждый вызов (`class extends CustomParser`): у каждого формата свой конструктор, и
  `Hub` никогда не даёт одному плагину заменить другой. Сам `Hub` не меняется.
- То, что бросает `accepts` или `read`, становится `HttpError('The <name> decoder could not decode the response body')`
  с брошенной ошибкой в `cause`: сообщение называет, чей декодер упал.

## Последствия

- Ядро не растёт (4033 байта); `decoder()` с `CustomParser` добавляет 0,15 КБ приложению, которое его импортирует.
- `Format`, `Feature`, `HttpRequest.as()`, `RequestOptions.as` и `Decoding.format` меняют типы. Вызов, который
  компилировался раньше, компилируется и сейчас; `.as()` теперь принимает ещё и имена установленных плагинов
  `decoder()`.
- `Extension.formats` теперь `string[]`, `Picker` и `Kit` хранят форматы под любым именем.
- Новый урок `36.format.custom` показывает задачу на всех шести инструментах.

## Рассмотренные варианты

- Открыть `Extension` как есть (`{ parsers: [{ decoder: { parse, wrap }, rank, formats }] }`): ноль байт, но
  пользователь пишет наши внутренние имена, и плагин ломается от любого изменения внутреннего контракта; отклонено.
- `decoder()` в ядре: импорт удобнее, но он съедает весь запас размера против ofetch; отклонено.
- Declaration merging (`declare module … { interface Formats { yaml: Config } }`, как у axios и Vue): лишний шаг для
  пользователя и один тип на всё приложение; отклонено.
- Ключ `Hub` по имени плагина или по экземпляру: изменение ядра, которое стоит байтов, а класс на вызов не стоит
  ничего; отклонено.
