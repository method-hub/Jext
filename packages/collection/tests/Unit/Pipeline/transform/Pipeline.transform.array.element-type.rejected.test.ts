import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Pipeline.transform should keep the element type', () => {
    it('when the callback returns elements of another type', () => {
        const utils = ArrayExtensions.of<number>([1, 2, 3]);

        // @ts-expect-error transform keeps the type of the value: another element type goes through chain
        const result = utils.transform((array) => array.map((item) => String(item)));

        expect(result).toBeInstanceOf(ArrayExtensions);
    });
});
