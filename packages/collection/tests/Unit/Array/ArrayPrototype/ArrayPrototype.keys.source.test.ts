import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.keys should leave the source array unchanged', () => {
    it('when the wrapper is immutable (the default)', () => {
        const source = [1, 2];

        const result = ArrayExtensions.of(source).keys();

        expect([...result]).toEqual([0, 1]);
        expect(source).toEqual([1, 2]);
    });
});
