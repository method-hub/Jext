import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { arrayBuffer, ArrayBufferExtensions } from '@Collection/ArrayBuffer';
import collection from '@metapraxis/jext-collection';

describe('collection.extend should recognize the ArrayBuffer brand', () => {
    it('when a native buffer comes from another realm', () => {
        const binary = collection.extend([arrayBuffer]);
        const native: unknown = runInNewContext('new ArrayBuffer(2)');

        const result = binary(native);

        expect(result).toBeInstanceOf(ArrayBufferExtensions);
    });
});
