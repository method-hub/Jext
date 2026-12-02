import { describe, expect, it } from 'vitest';
import { tallyBy } from '@Collection/Array/extensions';

describe('tallyBy should count the elements of every key', () => {
    it('when several elements share a key', () => {
        const array = ['one', 'two', 'three'];

        const result = tallyBy(array, (word) => word.length);

        expect([...result]).toEqual([
            [3, 2],
            [5, 1],
        ]);
    });
});
