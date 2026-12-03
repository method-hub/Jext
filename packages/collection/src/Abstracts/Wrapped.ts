import type ArrayExtensions from '@Collection/Array/ArrayExtensions';
import type BooleanExtensions from '@Collection/Boolean/BooleanExtensions';
import type MapExtensions from '@Collection/Map/MapExtensions';
import type NumberExtensions from '@Collection/Number/NumberExtensions';
import type ObjectExtensions from '@Collection/Object/ObjectExtensions';
import type SetExtensions from '@Collection/Set/SetExtensions';
import type StringExtensions from '@Collection/String/StringExtensions';

/**
 * @summary The wrapper a value of type `R` gets, the same choice `collection()` makes at runtime.
 *
 * @description Booleans, strings, numbers, arrays, maps, sets and other objects get their wrapper; anything else
 * (`null`, `undefined`, a function, a bigint, a symbol) stays a raw value and ends the chain. Maps are checked before
 * sets, because a map has every member of `ReadonlySet`.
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
          : R extends ReadonlyMap<infer K, infer V>
            ? MapExtensions<K, V>
            : R extends ReadonlySet<infer E>
              ? SetExtensions<E>
              : R extends (...args: never[]) => unknown
                ? R
                : R extends object
                  ? ObjectExtensions<R>
                  : R;

export default Wrapped;
