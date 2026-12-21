import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import JsonParser from '@Http/Parsers/JsonParser';
import type { Extension } from '@Http/Contract/Extension';
import type { StandardSchema } from '@Http/Contract/StandardSchema';

describe('Http.send should return the result of the check of the schema plugin', () => {
    beforeEach(() => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            new Response('{"id":1}', { headers: { 'Content-Type': 'application/json' } })
        );
    });

    it('when the request has a schema', async () => {
        const check = vi
            .fn<NonNullable<Extension['check']>>()
            .mockImplementation((data, _schema, response) =>
                Promise.resolve({ data: { data }, error: null, response })
            );
        const http = new Http(new Kit([{ decoder: new JsonParser(), rank: 0 }], [{ name: 'schema', check }]));
        const schema: StandardSchema = {
            '~standard': { version: 1, vendor: 'test', validate: (value) => ({ value }) },
        };

        const { data } = await http.send<unknown>('https://api.example.com/users/1', {}, { schema });

        expect(data).toEqual({ data: { id: 1 } });
        expect(check).toHaveBeenCalledWith({ id: 1 }, schema, expect.any(Response));
    });

    afterEach(() => vi.restoreAllMocks());
});
