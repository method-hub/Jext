import type { ArrayLeaf } from '../arrayTypes';

/**
 * @summary Flattens nested arrays and keeps selected leaf values.
 * @param array - The input array.
 * @param items - The items or lists of items.
 * @returns The matching flattened items.
 */
export const extract = <T>(array: readonly T[], ...items: (ArrayLeaf<T> | readonly ArrayLeaf<T>[])[]) => {
    const selected = new Set<ArrayLeaf<T>>(
        items.flatMap((item) => (Array.isArray(item) ? (item as ArrayLeaf<T>[]) : [item as ArrayLeaf<T>]))
    );

    return (array.flat(Infinity) as ArrayLeaf<T>[]).filter((value) => selected.has(value));
};
