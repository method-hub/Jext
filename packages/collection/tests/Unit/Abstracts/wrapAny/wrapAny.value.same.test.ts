import { describe, expect, it } from 'vitest';
import wrapAny from '@Collection/Abstracts/wrapAny';

describe('wrapAny should wrap the value without a copy', () => {
    it('when the value is an array', () => {
        const original = [1, 2];

        const result = wrapAny(original) as { get(): number[] };

        expect(result.get()).toBe(original);
    });
});
