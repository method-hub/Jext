import { describe, expect, it } from 'vitest';
import { min } from '@Collection/Array/extensions/min';

describe('min should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = min(source);

        expect(result).toEqual(1);
        expect(source).toStrictEqual(original);
    });
});
