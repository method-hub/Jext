import { describe, expectTypeOf, it } from 'vitest';
import collection from '@metapraxis/jext-collection';
import { arrayBuffer, type ArrayBufferExtensions } from '@metapraxis/jext-collection/array-buffer';
import type ArrayExtensions from '@Collection/Array/ArrayExtensions';
import type ObjectExtensions from '@Collection/Object/ObjectExtensions';

describe('collection.extend should type the plugin values and the core ones', () => {
    it('when a buffer and an array are passed to the extended collection', () => {
        const binary = collection.extend({ use: [arrayBuffer] });

        const wrappers = [binary(new ArrayBuffer(1)), binary([1]), collection(new ArrayBuffer(1))] as const;

        expectTypeOf(wrappers).toEqualTypeOf<
            readonly [ArrayBufferExtensions, ArrayExtensions<number>, ObjectExtensions<ArrayBuffer>]
        >();
    });
});
