import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('ArrayPrototype.values should preserve the source', () => {
    it('when it executes in the default mode', () => {
        const source = [1, 2];

        const result = collection(source).values();

        expect([...result]).toEqual([1, 2]);
        expect(source).toEqual([1, 2]);
    });
});
