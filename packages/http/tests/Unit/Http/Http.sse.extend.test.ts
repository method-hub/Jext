import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import { sse } from '@metapraxis/jext-http/sse';
import TextParser from '@Http/Parsers/TextParser';
import { hooks } from '@metapraxis/jext-http/hooks';

describe('Http.sse should use the baseUrl, headers and hooks of the client', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        fetch = vi
            .spyOn(globalThis, 'fetch')
            .mockResolvedValue(new Response('data: a\n\n', { headers: { 'Content-Type': 'text/event-stream' } }));
    });

    it('when the stream is opened from an extended client', async () => {
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }], [hooks])).extend({ use: [sse] });
        const api = http.extend({
            baseUrl: 'https://api.example.com/v1',
            headers: { 'X-Lang': 'en' },
            hooks: {
                beforeRequest: [
                    ({ url, init }) => ({ url, init: { ...init, headers: { Authorization: 'Bearer t' } } }),
                ],
            },
        });
        const events = api.sse('/events');

        for await (const event of events) {
            void event;
        }

        const [[url, init]] = fetch.mock.calls as Array<[string, RequestInit]>;

        expect(url).toBe('https://api.example.com/v1/events');
        expect(new Headers(init.headers).get('Authorization')).toBe('Bearer t');
    });

    afterEach(() => vi.restoreAllMocks());
});
