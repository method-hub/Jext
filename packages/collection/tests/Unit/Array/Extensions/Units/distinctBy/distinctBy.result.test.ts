import { describe, expect, it } from 'vitest';
import { distinctBy } from '@Collection/Array/extensions';

describe('distinctBy should keep the first element for every key', () => {
    it('when two elements share a key', () => {
        const array = [
            { id: 1, n: 'a' },
            { id: 1, n: 'b' },
            { id: 2, n: 'c' },
        ];

        const result = distinctBy(array, (item) => item.id);

        expect(result).toEqual([
            { id: 1, n: 'a' },
            { id: 2, n: 'c' },
        ]);
    });
});
