import { describe, expect, it } from 'vitest';
import { shuffle } from '@Collection/Array/extensions';

describe('shuffle should keep every element', () => {
    it('when it uses Math.random', () => {
        const array = [1, 2, 3, 4, 5];

        const result = shuffle(array);

        expect([...result].sort()).toEqual([1, 2, 3, 4, 5]);
    });
});
