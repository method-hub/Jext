import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';
import { arrayBuffer } from '@metapraxis/jext-collection/array-buffer';

describe('collection.extend should carry a failed chain through the methods of a plugin', () => {
    it('when a step throws before slice and byteLength', () => {
        const binary = collection.extend({ use: [arrayBuffer] });
        const chain = binary(new ArrayBuffer(2)).transform((): ArrayBuffer => {
            throw new RangeError('broken');
        });

        const read = (): number => chain.slice(1).byteLength();

        expect(read).toThrow(RangeError);
    });
});
