import { describe, expect, it } from 'vitest';
import Validator from '@Http/Delivery/Validator';
import type { StandardSchema } from '@Http/Contract/StandardSchema';
import ValidationError from '@Http/Error/ValidationError';

describe('Validator.check should return a ValidationError with the issues', () => {
    it('when the data does not pass the schema', async () => {
        const response = new Response('{"id":"1"}', { headers: { 'Content-Type': 'application/json' } });
        const issues = [{ message: 'Expected number', path: ['id'] }];
        const schema: StandardSchema = { '~standard': { version: 1, vendor: 'test', validate: () => ({ issues }) } };

        const { data, error } = await Validator.check({ id: '1' }, schema, response);

        expect(data).toBeNull();
        expect(error).toBeInstanceOf(ValidationError);
        expect(error).toMatchObject({ issues, value: { id: '1' }, status: 200, message: 'id: Expected number' });
    });
});
