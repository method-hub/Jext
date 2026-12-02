import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPipeline.lazy should read the array without copying or changing it', () => {
    it('when the lazy chain maps the elements', () => {
        const source = [{ n: 1 }];
        const wrapper = ArrayExtensions.of(source);

        const result = wrapper.lazy().get();

        expect(result[0]).toBe(source[0]);
        expect(source).toEqual([{ n: 1 }]);
    });
});
