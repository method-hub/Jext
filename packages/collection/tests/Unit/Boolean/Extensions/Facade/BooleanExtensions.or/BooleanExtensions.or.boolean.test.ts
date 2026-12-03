import { describe, expect, it } from 'vitest';
import BooleanExtensions from '@Collection/Boolean/BooleanExtensions';

describe('BooleanExtensions.or should return true', () => {
    it('when the second condition is true', () => {
        const sut = BooleanExtensions.of(false);

        const result = sut.or(true);

        expect(result.get()).toEqual(true);
    });
});
