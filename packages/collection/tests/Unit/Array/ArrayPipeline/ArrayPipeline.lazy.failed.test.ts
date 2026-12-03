import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPipeline.lazy should keep a failed chain failed', () => {
    it('when an earlier step threw', () => {
        const failed = ArrayExtensions.of<number>([1]).map((): number => {
            throw new RangeError('bad');
        });

        const result = failed.lazy().map((n) => n * 2);

        expect(() => result.get()).toThrow(RangeError);
    });
});
