import { describe, expect, it, vi } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Pipeline.catch should pass the original error to the handler', () => {
    it('when a step threw', () => {
        const error = new RangeError('broken');
        const sut = ArrayExtensions.of([1]);
        const handler = vi.fn(() => [0]);

        sut.map((): number => {
            throw error;
        }).catch(handler);

        expect(handler).toHaveBeenCalledWith(error);
    });
});
