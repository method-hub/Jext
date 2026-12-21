import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import TextParser from '@Http/Parsers/TextParser';

describe('Http.send should return the data and no error', () => {
    beforeEach(() => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('hello'));
    });

    it('when the chain decodes the response', async () => {
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }]));

        const result = await http.send<string>('https://api.example.com/text');

        expect(result).toEqual({ data: 'hello', error: null, response: expect.any(Response) as Response });
    });

    afterEach(() => vi.restoreAllMocks());
});
