import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('ArrayPrototype.with should preserve the source', () => {
    it('when it executes in the default mode', () => {
        const source = [1, 2];

        const result = collection(source).with(-1, 3);

        expect(result.get()).toEqual([1, 3]);
        expect(source).toEqual([1, 2]);
    });
});
