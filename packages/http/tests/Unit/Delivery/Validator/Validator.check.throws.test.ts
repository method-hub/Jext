import { describe, expect, it } from 'vitest';
import Validator from '@Http/Delivery/Validator';
import type { StandardSchema } from '@Http/Contract/StandardSchema';
import ValidationError from '@Http/Error/ValidationError';

describe('Validator.check should return an HttpError with the thrown error as cause', () => {
    it('when validate throws', async () => {
        const response = new Response('{"id":1}', { headers: { 'Content-Type': 'application/json' } });
        const cause = new RangeError('Broken schema');
        const schema: StandardSchema = {
            '~standard': {
                version: 1,
                vendor: 'test',
                validate: () => {
                    throw cause;
                },
            },
        };

        const { data, error } = await Validator.check({ id: 1 }, schema, response);

        expect(data).toBeNull();
        expect(error).not.toBeInstanceOf(ValidationError);
        expect(error?.message).toBe('The schema could not validate the response');
        expect(error?.cause).toBe(cause);
    });
});
