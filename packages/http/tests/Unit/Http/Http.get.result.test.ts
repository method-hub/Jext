import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import TextParser from '@Http/Parsers/TextParser';

describe('Http.get should resolve with the Result', () => {
    beforeEach(() => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('hello'));
    });

    it('when the request is awaited', async () => {
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }]));

        const result = await http.get<string>('https://api.example.com/text');

        expect(result).toEqual({ data: 'hello', error: null, response: expect.any(Response) as Response });
    });

    afterEach(() => vi.restoreAllMocks());
});
