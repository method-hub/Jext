import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.forEach should leave the source array unchanged', () => {
    it('when the wrapper is immutable (the default)', () => {
        const source = [1, 2];
        const seen: number[] = [];

        const result = ArrayExtensions.of(source).forEach((value) => {
            seen.push(value);
        });

        expect(result).toEqual(void 0);
        expect(source).toEqual([1, 2]);
        expect(seen).toEqual([1, 2]);
    });
});
