import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Pipeline.transform should pass the array itself to the callback', () => {
    it('when the callback reads it', () => {
        const original = [1, 2];
        const utils = ArrayExtensions.of<number>(original);
        let received: readonly number[] = [];

        utils.transform((array) => {
            received = array;

            return [...array];
        });

        expect(received).toBe(original);
    });
});
