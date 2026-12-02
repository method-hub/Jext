import { describe, expect, it } from 'vitest';
import Failure from '@Collection/Abstracts/Failure';

describe('Failure.catch should return the value as it is', () => {
    it('when the value has no wrapper', () => {
        const sut = new Failure(new Error('broken'));

        const result = sut.catch(() => null);

        expect(result).toBeNull();
    });
});
