import { describe, expect, it } from 'vitest';
import BooleanExtensions from '@Collection/Boolean/BooleanExtensions';

describe('BooleanExtensions.not should return a new wrapper', () => {
    it('when the value is negated', () => {
        const sut = BooleanExtensions.of(false);

        const result = sut.not();

        expect(result).not.toBe(sut);
        expect(sut.get()).toEqual(false);
    });
});
