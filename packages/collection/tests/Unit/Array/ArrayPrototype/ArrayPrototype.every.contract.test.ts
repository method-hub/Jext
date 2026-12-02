import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('ArrayPrototype.every should preserve the source', () => {
    it('when it executes in the default mode', () => {
        const source = [1, 2];

        const result = collection(source).every((n) => n > 0);

        expect(result).toEqual(true);
        expect(source).toEqual([1, 2]);
    });
});
