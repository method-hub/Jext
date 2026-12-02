import { describe, expect, expectTypeOf, it } from 'vitest';
import collection from '@metapraxis/jext-collection';
import { arrayBuffer, ArrayBufferExtensions } from '@Collection/ArrayBuffer';
import Value from '@Collection/Value';

describe('collection.extend should carry the registration through Array operations', () => {
    it('when map is followed by a conversion to bytes', () => {
        const source = [64, 65];
        const binary = collection.extend([arrayBuffer]);

        const extended = binary(source)
            .map((n) => n + 1)
            .toArrayBuffer();
        const base = collection(source)
            .map((n) => n + 1)
            .toArrayBuffer();

        expectTypeOf(extended).toEqualTypeOf<ArrayBufferExtensions<'array-buffer'>>();
        expectTypeOf(base).toEqualTypeOf<Value<ArrayBuffer>>();
        expect(extended).toBeInstanceOf(ArrayBufferExtensions);
        expect(extended.toArray().get()).toEqual([65, 66]);
        expect(base.constructor).toBe(Value);
        expect([...new Uint8Array(base.get())]).toEqual([65, 66]);
    });
});
