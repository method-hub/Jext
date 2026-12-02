import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('ArrayPrototype.toSpliced should preserve the source', () => {
    it('when it executes in the default mode', () => {
        const source = [1, 2];

        const result = collection(source).toSpliced(0, 1, 3);

        expect(result.get()).toEqual([3, 2]);
        expect(source).toEqual([1, 2]);
    });
});
