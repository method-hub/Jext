import { describe, expect, expectTypeOf, it } from 'vitest';
import collection from '@metapraxis/jext-collection';
import { arrayBuffer, ArrayBufferExtensions } from '@Collection/ArrayBuffer';

describe('collection.extend should keep registrations through built-in wrappers', () => {
    it('when a mutable array passes through Set and back into Array', () => {
        const binary = collection.extend([arrayBuffer]);

        const array = binary([65, 65]).mutable().toSet().toArray();
        const buffer = array.push(66).toArrayBuffer();

        expect(array.get()).toEqual([65, 66]);
        expectTypeOf(buffer).toEqualTypeOf<ArrayBufferExtensions<'array-buffer'>>();
        expect(buffer).toBeInstanceOf(ArrayBufferExtensions);
        expect(buffer.toArray().toArrayBuffer()).toBeInstanceOf(ArrayBufferExtensions);
    });
});
