import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import { sse } from '@metapraxis/jext-http/sse';
import TextParser from '@Http/Parsers/TextParser';
import { hooks } from '@metapraxis/jext-http/hooks';

/**
 * A body that gives one chunk and then fails, as a connection that drops.
 */
const dropping = (text: string): ReadableStream<Uint8Array> => {
    let pulls = 0;

    return new ReadableStream<Uint8Array>({
        pull(controller) {
            pulls += 1;

            if (pulls === 1) {
                controller.enqueue(new TextEncoder().encode(text));
            } else {
                controller.error(new TypeError('network error'));
            }
        },
    });
};

describe('Http.sse should run the beforeRequest hook for every connection', () => {
    beforeEach(() => {
        vi.spyOn(globalThis, 'fetch')
            .mockResolvedValueOnce(
                new Response(dropping('data: a\n\n'), { headers: { 'Content-Type': 'text/event-stream' } })
            )
            .mockResolvedValueOnce(new Response('data: b\n\n', { headers: { 'Content-Type': 'text/event-stream' } }));
    });

    it('when the stream reconnects once', async () => {
        const hook = vi.fn();
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }], [hooks])).extend({
            use: [sse],
            hooks: { beforeRequest: [hook] },
        });
        const events = http.sse('https://api.example.com/events').reconnect({ delay: 0 });

        for await (const event of events) {
            void event;
        }

        expect(hook).toHaveBeenCalledTimes(2);
    });

    afterEach(() => vi.restoreAllMocks());
});
