/** @summary An array callback receiving the element, index and read-only source. */
export type ArrayCallback<T, R> = (value: T, index: number, source: readonly T[]) => R;

/** @summary A predicate that narrows the matching element type. */
export type ArrayGuard<T, S extends T> = (value: T, index: number, source: readonly T[]) => value is S;

/** @summary A callback that updates an accumulator. */
// eslint-disable-next-line max-params -- The native reduce callback receives four arguments.
export type ArrayReducer<T, R> = (state: R, value: T, index: number, source: readonly T[]) => R;

/** @summary An item or a one-level list of items to insert. */
export type ArrayInsert<T> = Exclude<T, readonly unknown[]> | readonly T[];

/** @summary A non-array element reached by flattening nested arrays. */
export type ArrayLeaf<T> = T extends readonly (infer Item)[] ? ArrayLeaf<Item> : T;

/** @summary A row containing one optional item per input array. */
export type ZipRow<T, Lists extends readonly (readonly unknown[])[]> = [
    T | undefined,
    ...{ [K in keyof Lists]: Lists[K][number] | undefined },
];
