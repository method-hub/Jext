import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import JsonParser from '@Http/Parsers/JsonParser';
import type { StandardSchema } from '@Http/Contract/StandardSchema';

describe('Http.send should not call the schema', () => {
    let validate: Mock;

    beforeEach(() => {
        validate = vi.fn();
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            new Response('{"message":"Not found"}', { status: 404, headers: { 'Content-Type': 'application/json' } })
        );
    });

    it('when the server answers an error status', async () => {
        const http = new Http(new Kit([{ decoder: new JsonParser(), rank: 0 }]));
        const schema: StandardSchema = { '~standard': { version: 1, vendor: 'test', validate } };

        const { error } = await http.send<unknown>('https://api.example.com/users/1', {}, { schema });

        expect(validate).not.toHaveBeenCalled();
        expect(error?.status).toBe(404);
    });

    afterEach(() => vi.restoreAllMocks());
});
