import { describe, expect, it } from 'vitest';
import NumberExtensions from '@Collection/Number/NumberExtensions';

describe('Pipeline.is should fail the chain with the predicate error', () => {
    it('when the predicate throws', () => {
        const sut = NumberExtensions.of(1);

        const result = sut.is((): boolean => {
            throw new TypeError('broken');
        });

        expect(() => result.get()).toThrow(TypeError);
    });
});
