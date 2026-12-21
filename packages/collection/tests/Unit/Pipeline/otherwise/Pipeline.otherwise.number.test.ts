import { describe, expect, it } from 'vitest';
import NumberExtensions from '@Collection/Number/NumberExtensions';

describe('Pipeline.otherwise should replace NaN', () => {
    it('when the number is NaN', () => {
        const sut = NumberExtensions.of(Number('abc'));

        const result = sut.otherwise(0);

        expect(result.get()).toEqual(0);
    });
});
