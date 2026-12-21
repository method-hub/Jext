import { describe, expect, it } from 'vitest';
import { tally } from '@Collection/Array/extensions';

describe('tally should count NaN as one value', () => {
    it('when NaN occurs twice', () => {
        const array = [NaN, NaN];

        const result = tally(array);

        expect(result.get(NaN)).toBe(2);
    });
});
