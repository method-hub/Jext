import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPipeline.mutable should keep the mode on a newly computed array', () => {
    it('when map is followed by a write', () => {
        const mapped = ArrayExtensions.of<number>([1, 2]).mutable().map(String);

        const result = mapped.push('3');

        expect(result).toBe(mapped);
        expect(result.get()).toEqual(['1', '2', '3']);
    });
});
