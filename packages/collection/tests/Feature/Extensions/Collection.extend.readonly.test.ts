import { describe, expect, expectTypeOf, it } from 'vitest';
import collection from '@metapraxis/jext-collection';
import { arrayBuffer, ArrayBufferExtensions } from '@Collection/ArrayBuffer';

describe('collection.extend should preserve registration on copies of readonly arrays', () => {
    it('when a readonly source is copied before entering mutable mode', () => {
        const source: readonly number[] = [65];
        const binary = collection.extend([arrayBuffer]);

        const buffer = binary(source).slice().mutable().push(66).toArrayBuffer();

        expectTypeOf(buffer).toEqualTypeOf<ArrayBufferExtensions<'array-buffer'>>();
        expect(buffer.toArray().get()).toEqual([65, 66]);
        expect(source).toEqual([65]);
    });
});
