import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('ArrayPrototype.forEach should preserve the source', () => {
    it('when it executes in the default mode', () => {
        const source = [1, 2];
        const seen: number[] = [];

        const result = collection(source).forEach((value) => {
            seen.push(value);
        });

        expect(result).toEqual(void 0);
        expect(source).toEqual([1, 2]);
        expect(seen).toEqual([1, 2]);
    });
});
