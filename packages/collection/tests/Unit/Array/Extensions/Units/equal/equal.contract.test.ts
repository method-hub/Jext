import { describe, expect, it } from 'vitest';
import { equal } from '@Collection/Array/extensions/equal';

describe('equal should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = equal(source, [1, 2]);

        expect(result).toEqual(true);
        expect(source).toStrictEqual(original);
    });
});
