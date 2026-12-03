import type ArrayExtensions from '@Collection/Array/ArrayExtensions';
import type BooleanExtensions from '@Collection/Boolean/BooleanExtensions';
import type NumberExtensions from '@Collection/Number/NumberExtensions';
import type ObjectExtensions from '@Collection/Object/ObjectExtensions';
import type StringExtensions from '@Collection/String/StringExtensions';
import type { AnyPlugin, ExtendOptions, Extended } from '@Collection/Abstracts/Plugin';
import wrapAny from '@Collection/Abstracts/wrapAny';
import extend from '@Collection/Abstracts/extend';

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
 * @description Delegates to `src/Abstracts/wrapAny.ts`, the one place that picks the wrapper. Arrays are checked before
 * plain objects, because they are objects too; booleans after numbers (ADR 0005). Sets and maps are plugins (ADR 0009).
 *
 * @param value - The value to wrap.
 * @returns The matching wrapper, or `undefined` for a value of another type (`null`, a function, a bigint…).
 */
export default function collection(value: unknown): unknown {
    return wrapAny(value);
}

/**
 * @summary Returns a new `collection` that also wraps the values of the given plugins.
 *
 * @description A plugin adds a type the core does not wrap; it is a subpath export, so an app that does not import it
 * does not bundle it. The new function asks the plugins first, in the order of `use`, then wraps like `collection`;
 * `collection` itself does not change. A wrapper made inside a chain (`chain`, `pipe`, `up`) knows only the core
 * types: pass its value to the extended function again (collection ADR 0009).
 *
 * @template Ps - The plugins.
 * @param options - `use`: the plugins to install.
 * @returns The extended `collection`, which has `extend` too.
 *
 * @example
 * import { arrayBuffer } from '@metapraxis/jext-collection/array-buffer';
 *
 * const binary = collection.extend({ use: [arrayBuffer] });
 * binary(new ArrayBuffer(2)).byteLength(); // 2
 *
 * @see tests/Feature/Plugins
 */
collection.extend = function extendCollection<const Ps extends readonly AnyPlugin[]>(
    options: ExtendOptions<Ps>
): Extended<typeof collection, Ps> {
    return extend(wrapAny, [], options.use) as unknown as Extended<typeof collection, Ps>;
};
