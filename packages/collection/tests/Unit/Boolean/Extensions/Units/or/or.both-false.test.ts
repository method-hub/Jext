import { describe, expect, it } from 'vitest';
import { or } from '@Collection/Boolean/extensions';

describe('or should return false', () => {
    it('when both operands are false', () => {
        const result = or(false, () => false);

        expect(result).toEqual(false);
    });
});
