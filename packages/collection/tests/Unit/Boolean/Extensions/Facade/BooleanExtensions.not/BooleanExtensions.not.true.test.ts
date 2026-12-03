import { describe, expect, it } from 'vitest';
import BooleanExtensions from '@Collection/Boolean/BooleanExtensions';

describe('BooleanExtensions.not should negate the value', () => {
    it('when the value is true', () => {
        const sut = BooleanExtensions.of(true);

        const result = sut.not();

        expect(result.get()).toEqual(false);
    });
});
