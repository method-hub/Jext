import { describe, expect, it } from 'vitest';
import Failure from '@Collection/Abstracts/Failure';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Failure.catch should wrap the value of the handler', () => {
    it('when the handler returns an array', () => {
        const sut = new Failure(new Error('broken'));

        const result = sut.catch(() => [1]);

        expect(result).toBeInstanceOf(ArrayExtensions);
    });
});
