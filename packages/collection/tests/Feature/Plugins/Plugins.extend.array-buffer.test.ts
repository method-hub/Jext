import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';
import { arrayBuffer } from '@metapraxis/jext-collection/array-buffer';

describe('collection.extend should wrap the values of a plugin', () => {
    it('when the array-buffer plugin is installed and a buffer is passed', () => {
        const binary = collection.extend({ use: [arrayBuffer] });

        const result = binary(Uint8Array.of(1, 2, 3).buffer)
            .slice(1)
            .toArray()
            .map((byte) => byte * 2);

        expect(result.get()).toEqual([4, 6]);
    });
});
