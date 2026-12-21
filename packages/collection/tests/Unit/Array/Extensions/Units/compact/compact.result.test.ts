import { describe, expect, it } from 'vitest';
import { compact } from '@Collection/Array/extensions';

describe('compact should drop every falsy value', () => {
    it('when the array mixes falsy and truthy values', () => {
        const array = [0, -0, 0n, '', null, void 0, false, NaN, 1, 'a', []];

        const result = compact(array);

        expect(result).toEqual([1, 'a', []]);
    });
});
