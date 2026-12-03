import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';
import { arrayBuffer } from '@metapraxis/jext-collection/array-buffer';
import Value from '@Collection/Value';

describe('collection.extend should add plugins to the ones already installed', () => {
    it('when extend is called on an extended collection', () => {
        const dates = {
            name: 'date',
            test: (value: unknown): value is Date => value instanceof Date,
            wrap: (value: Date): Value<number> => new Value(value.getTime()),
        };
        const binary = collection.extend({ use: [arrayBuffer] });

        const both = binary.extend({ use: [dates] });

        expect([both(new Date(5)).get(), both(new ArrayBuffer(3)).byteLength()]).toEqual([5, 3]);
    });
});
