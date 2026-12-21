import type ArrayExtensions from '@Collection/Array/ArrayExtensions';
import type BooleanExtensions from '@Collection/Boolean/BooleanExtensions';
import type NumberExtensions from '@Collection/Number/NumberExtensions';
import type ObjectExtensions from '@Collection/Object/ObjectExtensions';
import type StringExtensions from '@Collection/String/StringExtensions';

/**
 * @summary The wrapper a value of type `R` gets, the same choice `collection()` makes at runtime.
 *
 * @description Booleans, strings, numbers, arrays and other objects get their wrapper; anything else (`null`,
 * `undefined`, a function, a bigint, a symbol) stays a raw value and ends the chain. A `Set` or a `Map` is an object
 * here: their wrappers are plugins (collection ADR 0009).
 *
 * @template R - The type of the value to wrap.
 *
 * @example
 * type Words = Wrapped<string[]>; // ArrayExtensions<string>
 */
type Wrapped<R> = R extends boolean
    ? BooleanExtensions
    : R extends string
      ? StringExtensions
      : R extends number
        ? NumberExtensions
        : R extends ReadonlyArray<infer E>
          ? ArrayExtensions<E>
          : R extends (...args: never[]) => unknown
            ? R
            : R extends object
              ? ObjectExtensions<R>
              : R;

export default Wrapped;
