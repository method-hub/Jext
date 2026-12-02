import { describe, expect, expectTypeOf, it } from 'vitest';
import collection from '@metapraxis/jext-collection';
import { arrayBuffer, ArrayBufferExtensions } from '@Collection/ArrayBuffer';

describe('collection.extend should wrap an ArrayBuffer produced from a readonly array', () => {
    it('when converting it directly to bytes', () => {
        const source: readonly number[] = [65];
        const binary = collection.extend([arrayBuffer]);

        const buffer = binary(source).toArrayBuffer();

        expectTypeOf(buffer).toEqualTypeOf<ArrayBufferExtensions<'array-buffer'>>();
        expect(buffer.toArray().get()).toEqual([65]);
    });
});
