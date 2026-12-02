import { describe, expect, it } from 'vitest';
import { empty } from '@Collection/Array/extensions/empty';

describe('empty should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [] as number[];
        const original = source.slice();

        const result = empty(source);

        expect(result).toEqual(true);
        expect(source).toStrictEqual(original);
    });
});
