import { describe, expect, it } from 'vitest';
import { filterDefined } from '@Collection/Array/extensions';

describe('filterDefined should keep null and drop void 0', () => {
    it('when the array has both', () => {
        const array = [1, void 0, null, 2];

        const result = filterDefined(array);

        expect(result).toEqual([1, null, 2]);
    });
});
