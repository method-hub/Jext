import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import TextParser from '@Http/Parsers/TextParser';
import { hooks } from '@metapraxis/jext-http/hooks';

describe('Http.send should send the request returned by the beforeRequest hook', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('ok'));
    });

    it('when the hook adds a header', async () => {
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }], [hooks])).extend({
            hooks: {
                beforeRequest: [
                    ({ url, init }) => {
                        const headers = new Headers(init.headers);

                        headers.set('Authorization', 'Bearer t');

                        return { url, init: { ...init, headers } };
                    },
                ],
            },
        });

        await http.get<string>('https://api.example.com/users');

        const [[, init]] = fetch.mock.calls as Array<[string, RequestInit]>;

        expect(new Headers(init.headers).get('Authorization')).toBe('Bearer t');
    });

    afterEach(() => vi.restoreAllMocks());
});
