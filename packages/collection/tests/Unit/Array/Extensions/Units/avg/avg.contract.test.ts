import { describe, expect, it } from 'vitest';
import { avg } from '@Collection/Array/extensions/avg';

describe('avg should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = avg(source);

        expect(result).toEqual(1.5);
        expect(source).toStrictEqual(original);
    });
});
