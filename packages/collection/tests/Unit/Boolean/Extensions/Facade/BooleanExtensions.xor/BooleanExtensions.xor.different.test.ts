import { describe, expect, it } from 'vitest';
import BooleanExtensions from '@Collection/Boolean/BooleanExtensions';

describe('BooleanExtensions.xor should return true', () => {
    it('when the values differ', () => {
        const sut = BooleanExtensions.of(true);

        const result = sut.xor(() => false);

        expect(result.get()).toEqual(true);
    });
});
