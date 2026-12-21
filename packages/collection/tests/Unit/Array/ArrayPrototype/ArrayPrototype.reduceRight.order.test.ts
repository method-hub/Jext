import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.reduceRight should fold from the last element', () => {
    it('when the array has elements', () => {
        const wrapper = ArrayExtensions.of(['a', 'b', 'c']);

        const result = wrapper.reduceRight((text, letter) => text + letter, '');

        expect(result).toBe('cba');
    });
});
