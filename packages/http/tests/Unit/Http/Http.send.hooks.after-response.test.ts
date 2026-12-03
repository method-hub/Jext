import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import TextParser from '@Http/Parsers/TextParser';
import { hooks } from '@metapraxis/jext-http/hooks';

describe('Http.send should decode the response returned by the afterResponse hook', () => {
    beforeEach(() => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('expired', { status: 401 }));
    });

    it('when the hook replaces a 401 with another response', async () => {
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }], [hooks])).extend({
            hooks: {
                afterResponse: [(response) => (response.status === 401 ? new Response('fresh') : response)],
            },
        });

        const result = await http.get<string>('https://api.example.com/users');

        expect(result).toEqual({ data: 'fresh', error: null, response: expect.any(Response) as Response });
    });

    afterEach(() => vi.restoreAllMocks());
});
