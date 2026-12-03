import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';
import { arrayBuffer } from '@metapraxis/jext-collection/array-buffer';

describe('collection.extend should wrap a buffer from another realm', () => {
    it('when the buffer was made in another context', () => {
        const buffer = runInNewContext('new ArrayBuffer(4)') as ArrayBuffer;
        const binary = collection.extend({ use: [arrayBuffer] });

        const result = binary(buffer).byteLength();

        expect(result).toEqual(4);
    });
});
