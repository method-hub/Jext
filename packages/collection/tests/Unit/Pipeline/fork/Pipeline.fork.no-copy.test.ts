import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Pipeline.fork should pass the same array to every callback', () => {
    it('when there are several callbacks', () => {
        const source = [1];
        const sut = ArrayExtensions.of(source);

        const result = sut.fork({ first: (list) => list, second: (list) => list });

        expect(result.get().first).toBe(source);
        expect(result.get().second).toBe(source);
    });
});
