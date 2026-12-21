import { describe, expect, it } from 'vitest';
import { compact } from '@Collection/Array/extensions/compact';

describe('compact should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [0, 1, false, ''];
        const original = source.slice();

        const result = compact(source);

        expect(result).toEqual([1]);
        expect(source).toStrictEqual(original);
    });
});
