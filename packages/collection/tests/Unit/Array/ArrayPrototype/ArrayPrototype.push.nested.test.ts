import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('ArrayPrototype.push should expand array arguments by one level', () => {
    it('when the elements of the source are arrays', () => {
        const source = [[1]];

        const result = collection(source).push([[2], [3]]);

        expect(source).toEqual([[1]]);
        expect(result.get()).toEqual([[1], [2], [3]]);
    });
});
