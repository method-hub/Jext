import { describe, expect, it } from 'vitest';
import { findMap } from '@Collection/Array/extensions';

describe('findMap should stop at the first defined result', () => {
    it('when several elements give a result', () => {
        const calls: number[] = [];
        const array = [1, 2, 3];
        const selector = (n: number) => {
            calls.push(n);

            return n > 1 ? n * 10 : void 0;
        };

        const result = findMap(array, selector);

        expect(result).toBe(20);
        expect(calls).toEqual([1, 2]);
    });
});
