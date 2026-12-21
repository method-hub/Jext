import { describe, expect, it } from 'vitest';
import { keyBy } from '@Collection/Array/extensions';

describe('keyBy should use the key a function returns', () => {
    it('when the key is a function', () => {
        const array = [{ id: 1 }, { id: 2 }];

        const result = keyBy(array, (item) => item.id * 10);

        expect([...result.keys()]).toEqual([10, 20]);
    });
});
