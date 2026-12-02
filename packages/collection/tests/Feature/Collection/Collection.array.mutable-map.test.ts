import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('collection should carry the mode onto a newly computed array', () => {
    it('when map is followed by a write', () => {
        const source = [1, 2];
        const mapped = collection(source).mutable().map(String);

        const result = mapped.push('3');

        expect(result).toBe(mapped);
        expect(mapped.get()).toEqual(['1', '2', '3']);
        expect(source).toEqual([1, 2]);
    });
});
