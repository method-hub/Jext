import { describe, expect, expectTypeOf, it } from 'vitest';
import collection from '@metapraxis/jext-collection';
import { arrayBuffer, ArrayBufferExtensions } from '@Collection/ArrayBuffer';
import Value from '@Collection/Value';

describe('collection.extend should isolate optional registrations', () => {
    it('when one factory installs the array-buffer module', () => {
        const buffer = new ArrayBuffer(3);
        const binary = collection.extend([arrayBuffer]);

        const extended = binary(buffer);
        const base = collection(buffer);

        expect(binary).not.toBe(collection);
        expectTypeOf(extended).toEqualTypeOf<ArrayBufferExtensions<'array-buffer'>>();
        expectTypeOf(base).toEqualTypeOf<Value<ArrayBuffer>>();
        expect(extended).toBeInstanceOf(ArrayBufferExtensions);
        expect(extended.byteLength).toBe(3);
        expect(base.constructor).toBe(Value);
        expect(base.get()).toBe(buffer);
    });
});
