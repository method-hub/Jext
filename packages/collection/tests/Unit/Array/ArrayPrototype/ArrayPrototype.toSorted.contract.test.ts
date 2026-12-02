import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('ArrayPrototype.toSorted should preserve the source', () => {
    it('when it executes in the default mode', () => {
        const source = [1, 2];

        const result = collection(source).toSorted((left, right) => right - left);

        expect(result.get()).toEqual([2, 1]);
        expect(source).toEqual([1, 2]);
    });
});
