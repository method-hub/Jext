import { describe, expect, it } from 'vitest';
import BooleanExtensions from '@Collection/Boolean/BooleanExtensions';

describe('BooleanRoot.toNumber should return 0', () => {
    it('when the value is false', () => {
        const sut = BooleanExtensions.of(false);

        const result = sut.toNumber();

        expect(result.get()).toEqual(0);
    });
});
