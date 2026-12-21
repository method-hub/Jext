import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import JsonParser from '@Http/Parsers/JsonParser';
import HttpError from '@Http/Error/HttpError';
import type { StandardSchema } from '@Http/Contract/StandardSchema';

describe('Http.send should return an HttpError that names the schema plugin', () => {
    beforeEach(() => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            new Response('{"id":1}', { headers: { 'Content-Type': 'application/json' } })
        );
    });

    it('when the request has a schema and the plugin is not installed', async () => {
        const http = new Http(new Kit([{ decoder: new JsonParser(), rank: 0 }]));
        const schema: StandardSchema = {
            '~standard': { version: 1, vendor: 'test', validate: (value) => ({ value }) },
        };

        const { data, error } = await http.send<unknown>('https://api.example.com/users/1', {}, { schema });

        expect(data).toBeNull();
        expect(error).toBeInstanceOf(HttpError);
        expect(error?.message).toContain('No plugin adds "schema"');
    });

    afterEach(() => vi.restoreAllMocks());
});
