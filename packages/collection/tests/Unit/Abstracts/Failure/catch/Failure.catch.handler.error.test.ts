import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Failure.catch should fail the chain with the handler error', () => {
    it('when the handler throws', () => {
        const sut = ArrayExtensions.of([1]).map((): number => {
            throw new RangeError('first');
        });

        const result = sut.catch(() => {
            throw new TypeError('second');
        });

        expect(() => result.get()).toThrow(TypeError);
    });
});
