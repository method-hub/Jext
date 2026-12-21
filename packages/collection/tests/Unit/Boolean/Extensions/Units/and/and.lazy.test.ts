import { describe, expect, it, vi } from 'vitest';
import { and } from '@Collection/Boolean/extensions';

describe('and should not read the second operand', () => {
    it('when the first is false', () => {
        const other = vi.fn(() => true);

        const result = and(false, other);

        expect(result).toEqual(false);
        expect(other).not.toHaveBeenCalled();
    });
});
