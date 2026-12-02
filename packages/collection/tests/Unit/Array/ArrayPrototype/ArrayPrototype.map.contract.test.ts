import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('ArrayPrototype.map should preserve the source', () => {
    it('when it executes in the default mode', () => {
        const source = [1, 2];

        const result = collection(source).map(String);

        expect(result.get()).toEqual(['1', '2']);
        expect(source).toEqual([1, 2]);
    });
});
