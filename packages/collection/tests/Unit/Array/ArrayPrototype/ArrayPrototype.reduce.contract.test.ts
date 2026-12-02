import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('ArrayPrototype.reduce should preserve the source', () => {
    it('when it executes in the default mode', () => {
        const source = [1, 2];

        const result = collection(source).reduce((sum, n) => sum + n);

        expect(result).toEqual(3);
        expect(source).toEqual([1, 2]);
    });
});
