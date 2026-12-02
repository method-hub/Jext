# 0008. collection: ленивые массивы и `validate` по Standard Schema

[English version](../en/0008-lazy-arrays-and-validate.md)

- Статус: принято
- Дата: 2026-12-03
- Ответственный: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Агент: Claude (Claude Code)

## Контекст

Каждый шаг массива строит новый массив, поэтому `map → filter → take(10)` над миллионом элементов сначала
отображает и фильтрует их все; у lodash, remeda и ramda для этого есть ленивые формы. Чтобы проверить неизвестное
значение (разобранный JSON, хранилище) по схеме, приходилось выходить из цепочки, хотя http уже проверяет по
Standard Schema.

## Решение

- `ArrayPipeline.lazy()` возвращает `ArrayLazy<T>` (`src/Array/ArrayLazy.ts`), вне лестницы. Он записывает `map`,
  `filter`, `take`, `drop`, `takeWhile`, `dropWhile` и выполняет их в `get()`, `first()`, `find()`, `toArray()`,
  `toJSON()` и итераторе одним циклом `for` по массиву, который не копируется. `take` и `takeWhile` останавливают
  цикл. Каждый шаг либо отображение, либо фильтр (`take`, `drop`, `takeWhile`, `dropWhile` это фильтры со
  счётчиками, которые создаются на каждый проход), поэтому у внутреннего цикла одна форма; отброшенный элемент выходит из
  него через `continue` с меткой, для чего нужен один `eslint-disable max-depth` с причиной.
- Ленивые callback'и получают только элемент, как в lodash: индекс значил бы на каждом шаге разное и стоил бы
  каждому шагу счётчика.
- `ArrayLazy` не обёртка: он получает `wrap` от `ArrayPipeline`, поэтому `toArray()` сохраняет режим записи и цикла
  импортов не появляется. Callback, бросивший ошибку, бросает её из `get()`, `first()` и `find()` (они заканчивают
  цепочку), а в `toArray()` роняет цепочку. На упавшей цепочке `lazy()` и ленивые методы пропускают работу, `get()`
  бросает.
- `Pipeline.validate(schema)` для всех типов: значение уходит в `schema['~standard'].validate`; результат получает
  обёртку, которую дал бы ему `collection()` (`Wrapped<InferOutput<S>>`). Найденные проблемы роняют цепочку с
  `ValidationError` (`issues`, `value`, сообщение по первой проблеме), асинхронная схема роняет её с `TypeError`, пока
  нет асинхронных цепочек. Типы Standard Schema скопированы из http (`src/Abstracts/StandardSchema.ts`): пакеты не
  зависят друг от друга.
- Пакет экспортирует только `collection()` (его типы для CommonJS это `export = collection`), поэтому
  `ValidationError` узнают по `name` и `issues`.

## Последствия

- Скорость, `npm run tests:performance` (`ArrayLazy.map-filter-take.perf.test.ts`), операций в секунду, больше
  лучше:

  | Случай                       | jext lazy | jext без lazy | lodash `chain` | remeda `pipe` | ramda `transduce` |
  | ---------------------------- | --------- | ------------- | -------------- | ------------- | ----------------- |
  | map → filter → take(100), 1k   | 142 k     | 70 k          | 184 k          | 156 k         | 30 k              |
  | map → filter → take(100), 1M   | 132 k     | 48            | 166 k          | 145 k         | 29 k              |
  | map → filter, 1k               | 59 k      | 89 k          | 83 k           | 59 k          | —                 |
  | map → filter, 1M               | 55        | 65            | 61             | 48            | —                 |

  `take` над миллионом элементов примерно в 2 800 раз быстрее обычной цепочки. Ленивая цепочка наравне с remeda,
  впереди ramda и отстаёт от lodash `chain` до 25%; маленький массив целиком быстрее читать без lazy. Пока это
  принято и остаётся целью работы над скоростью.
- Ещё два публичных метода (`lazy`, `validate`) и два внутренних типа (`ArrayLazy`, `ValidationError`); зависимостей
  во время выполнения нет.
