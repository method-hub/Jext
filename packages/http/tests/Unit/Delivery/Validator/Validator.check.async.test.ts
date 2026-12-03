import { describe, expect, it } from 'vitest';
import Validator from '@Http/Delivery/Validator';
import type { StandardSchema } from '@Http/Contract/StandardSchema';

describe('Validator.check should wait for the schema', () => {
    it('when validate returns a promise', async () => {
        const response = new Response('{"id":1}', { headers: { 'Content-Type': 'application/json' } });
        const schema: StandardSchema<unknown, { id: number }> = {
            '~standard': {
                version: 1,
                vendor: 'test',
                validate: (value) => Promise.resolve({ value: value as { id: number } }),
            },
        };

        const result = await Validator.check({ id: 1 }, schema, response);

        expect(result).toEqual({ data: { id: 1 }, error: null, response });
    });
});
