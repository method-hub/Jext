import { describe, expect, it } from 'vitest';
import BooleanExtensions from '@Collection/Boolean/BooleanExtensions';

describe('BooleanExtensions.xor should return false', () => {
    it('when both values are the same', () => {
        const sut = BooleanExtensions.of(true);

        const result = sut.xor(true);

        expect(result.get()).toEqual(false);
    });
});
