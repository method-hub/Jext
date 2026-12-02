import { describe, expect, it } from 'vitest';
import { empty } from '@Collection/Array/extensions';

describe('empty should return false', () => {
    it('when the array has only holes', () => {
        const array = new Array<number>(3);

        const result = empty(array);

        expect(result).toBe(false);
    });
});
