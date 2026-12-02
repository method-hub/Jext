import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('ArrayPrototype.find should preserve the source', () => {
    it('when it executes in the default mode', () => {
        const source = [1, 2];

        const result = collection(source).find((n) => n > 1);

        expect(result).toEqual(2);
        expect(source).toEqual([1, 2]);
    });
});
