import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';
import { arrayBuffer } from '@metapraxis/jext-collection/array-buffer';

describe('collection.extend should recover a failed chain of a plugin with catch', () => {
    it('when a step throws and catch returns a new buffer', () => {
        const binary = collection.extend({ use: [arrayBuffer] });
        const chain = binary(new ArrayBuffer(2)).transform((): ArrayBuffer => {
            throw new RangeError('broken');
        });

        const result = chain.slice(1).catch(() => new ArrayBuffer(5));

        expect(result.get().byteLength).toEqual(5);
    });
});
