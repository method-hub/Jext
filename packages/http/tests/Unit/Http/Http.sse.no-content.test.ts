import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import { sse } from '@metapraxis/jext-http/sse';
import TextParser from '@Http/Parsers/TextParser';
import type { ServerEvent } from '@Http/Contract/ServerEvent';

describe('Http.sse should end the loop without events and without reconnecting', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 204 }));
    });

    it('when the server answers 204', async () => {
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }])).extend({ use: [sse] });
        const received: ServerEvent[] = [];
        const stream = http.sse('https://api.example.com/events').reconnect({ delay: 0 });

        for await (const event of stream) {
            received.push(event);
        }

        expect(received).toEqual([]);
        expect(fetch).toHaveBeenCalledTimes(1);
    });

    afterEach(() => vi.restoreAllMocks());
});
