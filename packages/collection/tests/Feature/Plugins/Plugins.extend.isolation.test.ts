import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';
import { arrayBuffer } from '@metapraxis/jext-collection/array-buffer';
import ObjectExtensions from '@Collection/Object/ObjectExtensions';
import Value from '@Collection/Value';

describe('collection.extend should not change the collection it extends', () => {
    it('when a second plugin is added to an extended collection', () => {
        const dates = {
            name: 'date',
            test: (value: unknown): value is Date => value instanceof Date,
            wrap: (value: Date): Value<number> => new Value(value.getTime()),
        };
        const binary = collection.extend({ use: [arrayBuffer] });

        binary.extend({ use: [dates] });

        expect(binary(new Date(5))).toBeInstanceOf(ObjectExtensions);
    });
});
