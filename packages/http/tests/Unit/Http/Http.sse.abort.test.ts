import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import { sse } from '@metapraxis/jext-http/sse';
import TextParser from '@Http/Parsers/TextParser';

describe('Http.sse should end the loop without an error', () => {
    beforeEach(() => {
        vi.spyOn(globalThis, 'fetch').mockImplementation((_url, init) => {
            const body = new ReadableStream<Uint8Array>({
                start(controller) {
                    controller.enqueue(new TextEncoder().encode('data: a\n\n'));
                    init?.signal?.addEventListener('abort', () => controller.error(init.signal?.reason));
                },
            });

            return Promise.resolve(new Response(body, { headers: { 'Content-Type': 'text/event-stream' } }));
        });
    });

    it('when the signal aborts while the stream is open, even with reconnect', async () => {
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }])).extend({ use: [sse] });
        const controller = new AbortController();
        const received: string[] = [];
        const events = http.sse('https://api.example.com/events').signal(controller.signal).reconnect();

        for await (const event of events) {
            received.push(event.data);
            controller.abort();
        }

        expect(received).toEqual(['a']);
    });

    afterEach(() => vi.restoreAllMocks());
});
