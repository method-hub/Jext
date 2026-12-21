import { describe, expect, it, vi } from 'vitest';
import StringExtensions from '@Collection/String/StringExtensions';

describe('Pipeline.pipe should fail the chain and skip the next steps', () => {
    it('when a step throws', () => {
        const sut = StringExtensions.of('{bad');
        const next = vi.fn((list: number[]) => list);

        const result = sut.pipe((text) => JSON.parse(text) as number[], next);

        expect(() => result.get()).toThrow(SyntaxError);
        expect(next).not.toHaveBeenCalled();
    });
});
