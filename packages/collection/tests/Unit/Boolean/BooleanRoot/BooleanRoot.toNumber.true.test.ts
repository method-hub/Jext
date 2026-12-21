import { describe, expect, it } from 'vitest';
import BooleanExtensions from '@Collection/Boolean/BooleanExtensions';
import NumberExtensions from '@Collection/Number/NumberExtensions';

describe('BooleanRoot.toNumber should return 1', () => {
    it('when the value is true', () => {
        const sut = BooleanExtensions.of(true);

        const result = sut.toNumber();

        expect(result).toBeInstanceOf(NumberExtensions);
        expect(result.get()).toEqual(1);
    });
});
