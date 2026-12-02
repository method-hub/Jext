import { describe, expect, it } from 'vitest';
import { random } from '@Collection/Array/extensions/random';

describe('random should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = random(source, () => 0.75);

        expect(result).toEqual(2);
        expect(source).toStrictEqual(original);
    });
});
