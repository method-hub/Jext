import { describe, expect, it } from 'vitest';
import { and } from '@Collection/Boolean/extensions';

describe('and should return true', () => {
    it('when both operands are true', () => {
        const result = and(true, true);

        expect(result).toEqual(true);
    });
});
