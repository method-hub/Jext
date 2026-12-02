import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.join should write null and undefined as empty strings', () => {
    it('when the array holds them', () => {
        const wrapper = ArrayExtensions.of([1, null, void 0, 2]);

        const result = wrapper.join('-');

        expect(result).toBe('1---2');
    });
});
