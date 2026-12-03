import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import TextParser from '@Http/Parsers/TextParser';
import { hooks } from '@metapraxis/jext-http/hooks';
import { retry } from '@metapraxis/jext-http/retry';

describe('Http.send should run each hook once', () => {
    beforeEach(() => {
        vi.spyOn(globalThis, 'fetch')
            .mockResolvedValueOnce(new Response(null, { status: 503 }))
            .mockResolvedValueOnce(new Response('ok'));
    });

    it('when the request is retried once', async () => {
        const before = vi.fn();
        const after = vi.fn();
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }], [retry, hooks])).extend({
            hooks: { beforeRequest: [before], afterResponse: [after] },
        });
        const request = http.get<string>('https://api.example.com/users').retry({ limit: 1, delay: 0 });

        const result = await request;

        expect(result).toEqual({ data: 'ok', error: null, response: expect.any(Response) as Response });
        expect(before).toHaveBeenCalledTimes(1);
        expect(after).toHaveBeenCalledTimes(1);
    });

    afterEach(() => vi.restoreAllMocks());
});
