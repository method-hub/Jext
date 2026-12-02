import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import { sse } from '@metapraxis/jext-http/sse';
import TextParser from '@Http/Parsers/TextParser';

describe('Http.sse should connect again', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        fetch = vi
            .spyOn(globalThis, 'fetch')
            .mockRejectedValueOnce(new TypeError('Failed to fetch'))
            .mockResolvedValueOnce(new Response('data: a\n\n', { headers: { 'Content-Type': 'text/event-stream' } }));
    });

    it('when the first connection cannot be made', async () => {
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }])).extend({ use: [sse] });
        const received: string[] = [];
        const events = http.sse('https://api.example.com/events').reconnect({ delay: 0 });

        for await (const event of events) {
            received.push(event.data);
        }

        expect(received).toEqual(['a']);
        expect(fetch).toHaveBeenCalledTimes(2);
    });

    afterEach(() => vi.restoreAllMocks());
});
