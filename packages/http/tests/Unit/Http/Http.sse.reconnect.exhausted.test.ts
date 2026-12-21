import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import { sse } from '@metapraxis/jext-http/sse';
import TextParser from '@Http/Parsers/TextParser';

describe('Http.sse should throw an HttpError after the last reconnect', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        fetch = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    });

    it('when every connection fails and two reconnects are allowed', async () => {
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }])).extend({ use: [sse] });

        const loop = async (): Promise<void> => {
            const stream = http.sse('https://api.example.com/events').reconnect({ retries: 2, delay: 0 });

            for await (const event of stream) {
                void event;
            }
        };

        await expect(loop()).rejects.toHaveProperty('message', 'The request got no response');
        expect(fetch).toHaveBeenCalledTimes(3);
    });

    afterEach(() => vi.restoreAllMocks());
});
