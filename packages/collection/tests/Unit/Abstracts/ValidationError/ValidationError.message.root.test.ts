import { describe, expect, it } from 'vitest';
import ValidationError from '@Collection/Abstracts/ValidationError';

describe('ValidationError should give the message without a path', () => {
    it('when the issue is about the root value', () => {
        const issues = [{ message: 'Expected number' }];

        const error = new ValidationError(issues, 'x');

        expect(error.message).toBe('Expected number');
        expect(error).toBeInstanceOf(Error);
    });
});
