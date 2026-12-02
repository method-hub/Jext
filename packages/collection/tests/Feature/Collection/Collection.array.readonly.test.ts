import { describe, expect, expectTypeOf, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('collection should keep a read-only array in copy-on-write mode', () => {
    it('when a copied result enters mutable mode', () => {
        const source: readonly number[] = [1, 2];
        const wrapper = collection(source);

        const result = wrapper.slice().mutable().push(3);

        expectTypeOf(wrapper).not.toHaveProperty('mutable');
        expectTypeOf(wrapper.get()).toEqualTypeOf<readonly number[]>();
        expect(source).toEqual([1, 2]);
        expect(result.get()).toEqual([1, 2, 3]);
    });
});
