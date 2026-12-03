import type ArrayExtensions from '@Collection/Array/ArrayExtensions';
import type BooleanExtensions from '@Collection/Boolean/BooleanExtensions';
import type MapExtensions from '@Collection/Map/MapExtensions';
import type NumberExtensions from '@Collection/Number/NumberExtensions';
import type ObjectExtensions from '@Collection/Object/ObjectExtensions';
import type SetExtensions from '@Collection/Set/SetExtensions';
import type StringExtensions from '@Collection/String/StringExtensions';
import wrapAny from '@Collection/Abstracts/wrapAny';

/**
 * @summary Wraps a string.
 *
 * @param value - The string to wrap.
 * @returns A string wrapper.
 *
 * @example
 * collection('hello').capitalize().get(); // 'Hello'
 */
export default function collection(value: string): StringExtensions;
/**
 * @summary Wraps a number.
 *
 * @param value - The number to wrap.
 * @returns A number wrapper.
 *
 * @example
 * collection(150).clamp(0, 100).get(); // 100
 */
export default function collection(value: number): NumberExtensions;
/**
 * @summary Wraps a boolean.
 *
 * @description The wrapper is an object and is always truthy: read the boolean with `get()` before `if`.
 *
 * @param value - The boolean to wrap.
 * @returns A boolean wrapper.
 *
 * @example
 * collection(true).and(() => false).get(); // false
 */
export default function collection(value: boolean): BooleanExtensions;
/**
 * @summary Wraps an array.
 *
 * @description The array is not copied and never changed: every write works on a copy, and `mutable()` copies it
 * once before writing in place.
 *
 * @param value - The array to wrap.
 * @returns An array wrapper.
 *
 * @example
 * collection([1, 2]).map((item) => item * 2).get(); // [2, 4]
 */
export default function collection<A>(value: readonly A[] | A[]): ArrayExtensions<A>;
/**
 * @summary Wraps a set.
 *
 * @param value - The set to wrap; it is not copied and never changed.
 * @returns A set wrapper.
 *
 * @example
 * collection(new Set([1, 2])).has(2).get(); // true
 */
export default function collection<A>(value: Set<A>): SetExtensions<A>;
/**
 * @summary Wraps a map.
 *
 * @param value - The map to wrap; it is not copied and never changed.
 * @returns A map wrapper.
 *
 * @example
 * collection(new Map([['a', 1]])).mapValues((n) => n * 2).get(); // Map { a => 2 }
 */
export default function collection<K, V>(value: Map<K, V>): MapExtensions<K, V>;
/**
 * @summary Wraps an object.
 *
 * @param value - The object to wrap; it is not copied and never changed.
 * @returns An object wrapper.
 *
 * @example
 * collection({ a: 1, b: 2 }).pick(['a']).get(); // { a: 1 }
 */
export default function collection<A extends object>(value: A): ObjectExtensions<A>;

/**
 * @summary Picks the wrapper for a value by its runtime type.
 *
 * @description Delegates to `src/Abstracts/wrapAny.ts`, the one place that picks the wrapper. Arrays, sets and maps are
 * checked before plain objects, because they are objects too; booleans after numbers (ADR 0005).
 *
 * @param value - The value to wrap.
 * @returns The matching wrapper, or `undefined` for a value of another type (`null`, a function, a bigint…).
 */
export default function collection(value: unknown): unknown {
    return wrapAny(value);
}
