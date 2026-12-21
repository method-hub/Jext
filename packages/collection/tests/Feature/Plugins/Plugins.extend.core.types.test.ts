import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';
import { arrayBuffer } from '@metapraxis/jext-collection/array-buffer';

describe('collection.extend should wrap the core types as collection does', () => {
    it.each([
        ['an array', [1, 2], [1, 2]],
        ['a string', 'text', 'text'],
        ['an object', { a: 1 }, { a: 1 }],
    ])('when the value is %s', (_name, value, expected) => {
        const binary = collection.extend({ use: [arrayBuffer] });

        const result = binary(value as object);

        expect(result.get()).toEqual(expected);
    });
});
