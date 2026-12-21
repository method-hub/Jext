import { describe, expect, it } from 'vitest';
import { random } from '@Collection/Array/extensions/random';

describe('random should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = random(source, () => 0.75);

        expect(result).toEqual(2);
        expect(source).toStrictEqual(original);
    });
});
