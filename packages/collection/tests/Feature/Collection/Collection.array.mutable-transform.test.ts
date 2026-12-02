import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('collection should pass the current array into transform', () => {
    it('when mutable mode is active', () => {
        const source = [1, 2];

        const result = collection(source)
            .mutable()
            .transform((value) => {
                value.push(3);

                return value;
            });

        expect(result.get()).toBe(source);
        expect(source).toEqual([1, 2, 3]);
    });
});
