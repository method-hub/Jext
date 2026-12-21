/**
 * @summary The wrapped value as the callbacks of `transform` and `up` see it: read-only.
 *
 * @description The value is passed without a copy, so the type forbids changing it. `Readonly<T>` already makes
 * arrays `readonly T[]` and object properties read-only, but it leaves `set`, `add` and `delete` on maps and sets, so
 * those two become `ReadonlyMap` and `ReadonlySet`. A callback builds a new value instead.
 *
 * @template T - The type of the wrapped value.
 *
 * @example
 * type Numbers = ReadonlyValue<number[]>; // readonly number[]
 */
type ReadonlyValue<T> =
    T extends Map<infer K, infer V> ? ReadonlyMap<K, V> : T extends Set<infer E> ? ReadonlySet<E> : Readonly<T>;

export default ReadonlyValue;
