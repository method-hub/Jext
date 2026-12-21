import { describe, expectTypeOf, it } from 'vitest';
import { http, type StandardSchema } from '@metapraxis/jext-http';
import { schema } from '@metapraxis/jext-http/schema';

describe('Http.extend should add .schema() to the requests of a client with the schema plugin', () => {
    it('when the schema plugin is installed and the core has none', () => {
        const core = http;
        const User: StandardSchema<unknown, { id: number }> = {
            '~standard': { version: 1, vendor: 'test', validate: (value) => ({ value: value as { id: number } }) },
        };

        const client = http.extend({ use: [schema] });

        expectTypeOf(client.get<unknown>('/users/1').schema(User)).resolves.toHaveProperty('data');
        expectTypeOf(client.post<unknown>('/users')).toHaveProperty('schema');
        expectTypeOf(core.get<unknown>('/users/1')).not.toHaveProperty('schema');
        // @ts-expect-error: the core has no schema option
        core.get<unknown>('/users/1', { schema: User });
    });
});
