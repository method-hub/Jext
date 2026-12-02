import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('ArrayPrototype.push should preserve the source', () => {
    it('when it executes in the default mode', () => {
        const source = [1, 2];

        const result = collection(source).push(10, [3, 4]);

        expect(result.get()).toEqual([1, 2, 10, 3, 4]);
        expect(source).toEqual([1, 2]);
    });
});
