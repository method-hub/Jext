import { describe, expect, expectTypeOf, it } from 'vitest';
import collection from '@metapraxis/jext-collection';
import { arrayBuffer, ArrayBufferExtensions } from '@Collection/ArrayBuffer';

describe('collection.extend should retain previously installed registrations', () => {
    it('when extending an already configured factory with an empty list', () => {
        const originals = [arrayBuffer] as const;
        const binary = collection.extend(originals);

        const child = binary.extend([]);
        const result = child(new ArrayBuffer(1));

        expect(child).not.toBe(binary);
        expectTypeOf(result).toEqualTypeOf<ArrayBufferExtensions<'array-buffer'>>();
        expect(result).toBeInstanceOf(ArrayBufferExtensions);
    });
});
