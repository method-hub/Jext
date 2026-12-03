import { describe, expect, it } from 'vitest';
import { xor } from '@Collection/Boolean/extensions';

describe('xor should return true', () => {
    it('when exactly one operand is true', () => {
        const result = xor(false, () => true);

        expect(result).toEqual(true);
    });
});
