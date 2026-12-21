import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import Failure from '@Collection/Abstracts/Failure';
import BooleanExtensions from '@Collection/Boolean/BooleanExtensions';
import NumberExtensions from '@Collection/Number/NumberExtensions';
import ObjectExtensions from '@Collection/Object/ObjectExtensions';
import StringExtensions from '@Collection/String/StringExtensions';
import { isArray, isBoolean, isNumber, isObject, isString } from '@Collection/types';

/**
 * @summary Picks the wrapper for a value by its runtime type.
 *
 * @description The one place that decides which wrapper a value gets: `collection()` and the shared methods of
 * `Pipeline` (through `wrapAny` of every `<T>Extensions`) both call it. Arrays are checked before plain objects,
 * because they are objects too. A `Set`, a `Map` or any other object a plugin wraps is a plain object here: only an
 * extended `collection` asks the plugins (collection ADR 0009). The wrappers are only used when the function runs, so
 * the import cycle with the wrapper classes is safe once any `<T>Extensions` or `index.ts` is loaded.
 *
 * @param value - The value to wrap.
 * @returns The matching wrapper, or `undefined` for a value of another type (`null`, a function, a bigint…).
 *
 * @example
 * wrapAny([1, 2]); // ArrayExtensions<number>
 *
 * @see tests/Unit/Abstracts/wrapAny
 */
export default function wrapAny(value: unknown): unknown {
    if (isArray(value)) {
        return new ArrayExtensions(value);
    }

    if (isString(value)) {
        return new StringExtensions(value);
    }

    if (isNumber(value)) {
        return new NumberExtensions(value);
    }

    if (isBoolean(value)) {
        return new BooleanExtensions(value);
    }

    if (isObject(value)) {
        return new ObjectExtensions(value);
    }
}

Failure.install(
    () => [ArrayExtensions, BooleanExtensions, NumberExtensions, ObjectExtensions, StringExtensions],
    wrapAny
);
