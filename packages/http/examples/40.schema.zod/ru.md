# Проверить ответ схемой zod

[English version](en.md)

`GET /users/1` возвращает пользователя; схема zod проверяет его и даёт тип. Каждая вкладка возвращает проверенного
пользователя.

<!-- @variants -->

## В чём разница

- **jext** принимает в `.schema()` любую [Standard Schema](https://standardschema.dev) (zod, valibot, ArkType…): `data`
  получает тип схемы, а несовпадение приходит как `ValidationError` в `error`, без исключения. `.schema()` даёт плагин
  schema, `http.extend({ use: [schema] })`: приложение, которое не проверяет данные, его не скачивает.
- **ky** тоже принимает Standard Schema в `.json(schema)` и при несовпадении бросает `SchemaValidationError`.
- **fetch**, **XMLHttpRequest**, **axios** и **ofetch** ничего не знают о схемах: урок вызывает `User.parse()` на
  данных, и тот бросает `ZodError`.
