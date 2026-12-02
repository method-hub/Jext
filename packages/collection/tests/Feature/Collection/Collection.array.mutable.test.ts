import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('collection should write in place and leave the source unchanged', () => {
    it('when a chain switches to mutable mode and back', () => {
        const source = [3, 1];
        const chain = collection(source).mutable().push(2).sort().immutable();

        const result = chain.push(4).get();

        expect(result).toEqual([1, 2, 3, 4]);
        expect(chain.get()).toEqual([1, 2, 3]);
        expect(source).toEqual([3, 1]);
    });
});
