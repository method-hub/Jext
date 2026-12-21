import { describe, expect, it } from 'vitest';
import { windowed } from '@Collection/Array/extensions';

describe('windowed should throw a RangeError', () => {
    it('when the size is not an integer', () => {
        const array = [1, 2];

        const act = () => windowed<number>(array, 1.5);

        expect(act).toThrow(RangeError);
    });
});
