import { describe, expect, it } from 'vitest';
import { groupBy } from '@Collection/Array/extensions';

describe('groupBy should keep the source order inside every group', () => {
    it('when several elements share a key', () => {
        const array = ['one', 'three', 'two'];

        const result = groupBy(array, (word) => word.length);

        expect([...result]).toEqual([
            [3, ['one', 'two']],
            [5, ['three']],
        ]);
    });
});
