import { describe, expect, it } from 'vitest';
import { min } from '@Collection/Array/extensions/min';

describe('min should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = min(source);

        expect(result).toEqual(1);
        expect(source).toStrictEqual(original);
    });
});
