import { describe, expect, it } from 'vitest';
import { xor } from '@Collection/Boolean/extensions';

describe('xor should return false', () => {
    it('when both operands are true', () => {
        const result = xor(true, true);

        expect(result).toEqual(false);
    });
});
