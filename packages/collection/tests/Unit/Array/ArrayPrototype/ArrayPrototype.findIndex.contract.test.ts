import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('ArrayPrototype.findIndex should preserve the source', () => {
    it('when it executes in the default mode', () => {
        const source = [1, 2];

        const result = collection(source).findIndex((n) => n === 2);

        expect(result).toEqual(1);
        expect(source).toEqual([1, 2]);
    });
});
