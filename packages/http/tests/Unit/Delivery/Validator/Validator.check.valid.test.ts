import { describe, expect, it } from 'vitest';
import Validator from '@Http/Delivery/Validator';
import type { StandardSchema } from '@Http/Contract/StandardSchema';

describe('Validator.check should return the value the schema returned', () => {
    it('when the data passes the schema', async () => {
        const response = new Response('{"id":1}', { headers: { 'Content-Type': 'application/json' } });
        const schema: StandardSchema<unknown, { id: number; checked: boolean }> = {
            '~standard': {
                version: 1,
                vendor: 'test',
                validate: (value) => ({ value: { ...(value as { id: number }), checked: true } }),
            },
        };

        const result = await Validator.check({ id: 1 }, schema, response);

        expect(result).toEqual({ data: { id: 1, checked: true }, error: null, response });
    });
});
