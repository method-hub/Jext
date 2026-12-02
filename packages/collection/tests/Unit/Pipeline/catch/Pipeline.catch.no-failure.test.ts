import { describe, expect, it, vi } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Pipeline.catch should return the same wrapper and not call the handler', () => {
    it('when the chain did not fail', () => {
        const sut = ArrayExtensions.of([1]);
        const handler = vi.fn(() => [0]);

        const result = sut.catch(handler);

        expect(result).toBe(sut);
        expect(handler).not.toHaveBeenCalled();
    });
});
