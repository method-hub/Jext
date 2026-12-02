import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('ArrayPrototype.with should create an independent array in the browser', () => {
    it('when a copy is subsequently edited in mutable mode', () => {
        const source = [1, 2];

        const result = collection(source).mutable().with(-1, 3).push(4).get();

        expect(result).toEqual([1, 3, 4]);
        expect(source).toEqual([1, 2]);
    });
});
