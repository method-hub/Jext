import { describe, expect, it } from 'vitest';
import { sortBy } from '@Collection/Array/extensions';

describe('sortBy should sort by string keys', () => {
    it('when the keys are strings', () => {
        const array = ['b', 'c', 'a'];

        const result = sortBy(array, (letter) => letter);

        expect(result).toEqual(['a', 'b', 'c']);
    });
});
