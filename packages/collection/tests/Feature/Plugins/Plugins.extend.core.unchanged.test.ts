import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';
import { arrayBuffer } from '@metapraxis/jext-collection/array-buffer';
import ObjectExtensions from '@Collection/Object/ObjectExtensions';

describe('collection.extend should leave collection itself without the plugin', () => {
    it('when a buffer is passed to collection after extend', () => {
        collection.extend({ use: [arrayBuffer] });

        const result = collection(new ArrayBuffer(2));

        expect(result).toBeInstanceOf(ObjectExtensions);
    });
});
