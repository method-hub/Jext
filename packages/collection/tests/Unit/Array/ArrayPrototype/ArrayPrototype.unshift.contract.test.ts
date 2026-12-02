import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('ArrayPrototype.unshift should preserve the source', () => {
    it('when it executes in the default mode', () => {
        const source = [1, 2];

        const result = collection(source).unshift([4, 5]);

        expect(result.get()).toEqual([4, 5, 1, 2]);
        expect(source).toEqual([1, 2]);
    });
});
