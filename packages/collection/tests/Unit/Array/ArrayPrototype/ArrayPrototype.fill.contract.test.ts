import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('ArrayPrototype.fill should preserve the source', () => {
    it('when it executes in the default mode', () => {
        const source = [1, 2];

        const result = collection(source).fill(0, 1);

        expect(result.get()).toEqual([1, 0]);
        expect(source).toEqual([1, 2]);
    });
});
