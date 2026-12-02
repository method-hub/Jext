import { describe, expect, it } from 'vitest';
import { filterDefined } from '@Collection/Array/extensions';

describe('filterDefined should return an empty array', () => {
    it('when every element is void 0', () => {
        const array = [void 0, void 0];

        const result = filterDefined(array);

        expect(result).toEqual([]);
    });
});
