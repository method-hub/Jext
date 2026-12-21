import { describe, expect, it } from 'vitest';
import ValidationError from '@Collection/Abstracts/ValidationError';

describe('ValidationError should name the first issue and count the rest', () => {
    it('when the schema found several issues', () => {
        const issues = [{ message: 'Expected string', path: ['user', { key: 'name' }] }, { message: 'Required' }];

        const error = new ValidationError(issues, {});

        expect(error.message).toBe('user.name: Expected string (and 1 more)');
    });
});
