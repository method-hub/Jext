import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('ArrayPrototype.filter should preserve the source', () => {
    it('when it executes in the default mode', () => {
        const source = [1, 2];

        const result = collection(source).filter((n) => n > 1);

        expect(result.get()).toEqual([2]);
        expect(source).toEqual([1, 2]);
    });
});
