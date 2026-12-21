import { describe, expect, it } from 'vitest';
import NumberExtensions from '@Collection/Number/NumberExtensions';

describe('Pipeline.pipe should return the result as it is', () => {
    it('when the result has no wrapper', () => {
        const sut = NumberExtensions.of(1);

        const result = sut.pipe(() => null);

        expect(result).toBeNull();
    });
});
