import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import TextParser from '@Http/Parsers/TextParser';

describe('Http.extend should not limit the request', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        fetch = vi.spyOn(globalThis, 'fetch').mockImplementation(() => Promise.resolve(new Response('ok')));
    });

    it('when the request turns the timeout off with timeout(0)', async () => {
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }]));
        const api = http.extend({ timeout: 20 });
        const request = api.get<string>('/report').timeout(0);

        await request;

        const [[, init]] = fetch.mock.calls as Array<[string, RequestInit]>;

        expect(init.signal).toBeNull();
    });

    afterEach(() => vi.restoreAllMocks());
});
