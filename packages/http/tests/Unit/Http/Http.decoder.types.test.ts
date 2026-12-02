import { describe, expectTypeOf, it } from 'vitest';
import { http } from '@metapraxis/jext-http';
import { decoder } from '@metapraxis/jext-http/decoder';

describe('Http.extend should type .as() with the data of a decoder of the application', () => {
    it('when a decoder is installed and the core has none', () => {
        const properties = decoder({
            name: 'properties',
            accepts: ({ contentType }) => contentType.startsWith('text/x-java-properties'),
            read: async (response): Promise<Record<string, string>> => ({ body: await response.text() }),
        });

        const client = http.extend({ use: [properties] });

        expectTypeOf(client.get<unknown>('/user').as('properties'))
            .resolves.toHaveProperty('data')
            .toEqualTypeOf<Record<string, string> | null>();
        expectTypeOf(client.get<{ id: number }>('/user').as('json'))
            .resolves.toHaveProperty('data')
            .toEqualTypeOf<{ id: number } | null>();
        // @ts-expect-error: the core has no properties format
        http.get<unknown>('/user').as('properties');
        // @ts-expect-error: the client has no yaml format
        client.get<unknown>('/user').as('yaml');
    });
});
