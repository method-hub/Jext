import { describe, expect, it } from 'vitest';
import ValidationError from '@Collection/Abstracts/ValidationError';

describe('ValidationError should say that the value did not match', () => {
    it('when the list of issues is empty', () => {
        const issues: [] = [];

        const error = new ValidationError(issues, 1);

        expect(error.message).toBe('The value did not match the schema');
        expect(error.name).toBe('ValidationError');
    });
});
