import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Failure.result should keep a thrown value that is not an Error', () => {
    it('when a callback throws a string', () => {
        const sut = ArrayExtensions.of([1]).map((): number => {
            // eslint-disable-next-line @typescript-eslint/only-throw-error
            throw 'broken';
        });

        const result = sut.result();

        expect(result).toEqual({ data: null, error: 'broken' });
    });
});
