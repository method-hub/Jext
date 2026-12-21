import { describe, expect, it } from 'vitest';
import { chunk } from '@Collection/Array/extensions';

describe('chunk should throw a RangeError', () => {
    it('when the size is not an integer', () => {
        const array = [1, 2, 3];

        const act = () => chunk<number>(array, 1.5);

        expect(act).toThrow(RangeError);
    });
});
