import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('collection should accept a read-only array and never change it', () => {
    it('when the wrapper writes in mutable mode', () => {
        const source: readonly number[] = Object.freeze([1, 2]);

        const result = collection(source).mutable().push(3).get();

        expect(result).toEqual([1, 2, 3]);
        expect(source).toEqual([1, 2]);
    });
});
