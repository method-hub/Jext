import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.reduceRight should throw a TypeError', () => {
    it('when the array is empty and there is no initial value', () => {
        const wrapper = ArrayExtensions.of<number>([]);

        const act = () => wrapper.reduceRight((total, n) => total + n);

        expect(act).toThrow(TypeError);
    });
});
