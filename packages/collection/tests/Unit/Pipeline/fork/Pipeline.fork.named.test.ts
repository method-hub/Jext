import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import ObjectExtensions from '@Collection/Object/ObjectExtensions';

describe('Pipeline.fork should collect the results by name', () => {
    it('when every callback returns a value', () => {
        const sut = ArrayExtensions.of([3, 1, 2]);

        const result = sut.fork({ count: (list) => list.length, top: (list) => Math.max(...list) });

        expect(result).toBeInstanceOf(ObjectExtensions);
        expect(result.get()).toEqual({ count: 3, top: 3 });
    });
});
