import { describe, expect, it } from 'vitest';
import { distinctBy } from '@Collection/Array/extensions/distinctBy';

describe('distinctBy should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2, 3];
        const original = source.slice();

        const result = distinctBy(source, (n) => n % 2);

        expect(result).toEqual([1, 2]);
        expect(source).toStrictEqual(original);
    });
});
