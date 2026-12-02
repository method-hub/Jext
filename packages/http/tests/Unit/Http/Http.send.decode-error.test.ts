import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import JsonParser from '@Http/Parsers/JsonParser';
import HttpError from '@Http/Error/HttpError';

describe('Http.send should return an HttpError with the decoding error as cause', () => {
    beforeEach(() => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            new Response('{"id":', { headers: { 'Content-Type': 'application/json' } })
        );
    });

    it('when a 2xx body cannot be decoded', async () => {
        const http = new Http(new Kit([{ decoder: new JsonParser<{ id: number }>(), rank: 0 }]));

        const { data, error } = await http.send<{ id: number }>('https://api.example.com/data');

        expect(data).toBeNull();
        expect(error).toBeInstanceOf(HttpError);
        expect(error?.status).toBe(200);
        expect(error?.data).toBeNull();
        expect(error?.cause).toHaveProperty('name', 'SyntaxError');
    });

    afterEach(() => vi.restoreAllMocks());
});
