import { describe, expect, it } from 'vitest';
import ValidationError from '@Http/Error/ValidationError';

describe('ValidationError.toJSON should add the issues and the value to what HttpError gives', () => {
    it('when the data failed the schema', () => {
        const issues = [{ message: 'Expected string', path: ['name'] }];
        const error = new ValidationError(issues, { name: 1 }, { status: 200, response: null, data: null });

        const json: unknown = JSON.parse(JSON.stringify(error));

        expect(json).toEqual({
            name: 'ValidationError',
            message: 'name: Expected string',
            status: 200,
            url: null,
            data: null,
            issues: [{ message: 'Expected string', path: ['name'] }],
            value: { name: 1 },
        });
    });
});
