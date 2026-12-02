import { describe, expect, it } from 'vitest';
import { diff } from '@Collection/Array/extensions';

describe('diff should keep an equal object that is not the same reference', () => {
    it('when the other array has a copy of an object', () => {
        const array = [{ id: 1 }];

        const result = diff<{ id: number }>(array, [{ id: 1 }]);

        expect(result).toEqual([{ id: 1 }]);
    });
});
