import { describe, expect, it } from 'vitest';
import Failure from '@Collection/Abstracts/Failure';

describe('Failure.result should give the error and no value', () => {
    it('when it is called', () => {
        const error = new Error('broken');
        const sut = new Failure(error);

        const result = sut.result();

        expect(result).toEqual({ data: null, error });
    });
});
