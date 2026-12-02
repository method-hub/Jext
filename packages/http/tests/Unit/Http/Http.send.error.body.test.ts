import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import JsonParser from '@Http/Parsers/JsonParser';

describe('Http.send should decode the error body into error.data', () => {
    beforeEach(() => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            new Response('{"message":"User not found"}', {
                status: 404,
                headers: { 'Content-Type': 'application/json' },
            })
        );
    });

    it('when the error response has a JSON body', async () => {
        const http = new Http(new Kit([{ decoder: new JsonParser<{ message: string }>(), rank: 0 }]));

        const { error } = await http.send<{ id: number }, { message: string }>('https://api.example.com/users/42');

        expect(error?.data).toEqual({ message: 'User not found' });
    });

    afterEach(() => vi.restoreAllMocks());
});
