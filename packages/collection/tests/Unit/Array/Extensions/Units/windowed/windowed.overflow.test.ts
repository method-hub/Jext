import { describe, expect, it } from 'vitest';
import { windowed } from '@Collection/Array/extensions';

describe('windowed should return no windows', () => {
    it('when the size is larger than the length', () => {
        const array = [1, 2];

        const result = windowed<number>(array, 3);

        expect(result).toEqual([]);
    });
});
