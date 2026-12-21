import { describe, expect, it } from 'vitest';
import { windowed } from '@Collection/Array/extensions/windowed';

describe('windowed should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2, 3];
        const original = source.slice();

        const result = windowed(source, 2);

        expect(result).toEqual([
            [1, 2],
            [2, 3],
        ]);
        expect(source).toStrictEqual(original);
    });
});
