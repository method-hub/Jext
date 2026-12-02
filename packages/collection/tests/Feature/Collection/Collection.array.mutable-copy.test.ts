import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('collection should preserve a separate result from a native copying method', () => {
    it('when that method executes in mutable mode', () => {
        const source = [1, 2];

        const result = collection(source).mutable().with(-1, 3).push(4);

        expect(source).toEqual([1, 2]);
        expect(result.get()).toEqual([1, 3, 4]);
    });
});
