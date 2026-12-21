import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import { sse } from '@metapraxis/jext-http/sse';
import TextParser from '@Http/Parsers/TextParser';
import { hooks } from '@metapraxis/jext-http/hooks';

describe('Http.sse should throw the HttpError of the hook without reconnecting', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        fetch = vi
            .spyOn(globalThis, 'fetch')
            .mockResolvedValue(new Response('data: a\n\n', { headers: { 'Content-Type': 'text/event-stream' } }));
    });

    it('when a beforeRequest hook throws', async () => {
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }], [hooks])).extend({
            use: [sse],
            hooks: {
                beforeRequest: [
                    () => {
                        throw new Error('no token');
                    },
                ],
            },
        });

        const loop = async (): Promise<void> => {
            const events = http.sse('https://api.example.com/events').reconnect({ delay: 0 });

            for await (const event of events) {
                void event;
            }
        };

        await expect(loop()).rejects.toHaveProperty('message', 'A beforeRequest hook failed');
        expect(fetch).not.toHaveBeenCalled();
    });

    afterEach(() => vi.restoreAllMocks());
});
