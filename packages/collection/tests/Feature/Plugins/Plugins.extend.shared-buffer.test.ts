import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';
import { arrayBuffer } from '@metapraxis/jext-collection/array-buffer';
import ObjectExtensions from '@Collection/Object/ObjectExtensions';

describe('collection.extend should leave to the core a value no plugin takes', () => {
    it('when a SharedArrayBuffer is passed to the array-buffer plugin', () => {
        const binary = collection.extend({ use: [arrayBuffer] });

        const result = binary(new SharedArrayBuffer(2));

        expect(result).toBeInstanceOf(ObjectExtensions);
    });
});
