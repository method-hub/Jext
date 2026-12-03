import { describe, expect, it, vi } from 'vitest';
import Kit from '@Http/Root/Kit';

describe('Kit.fetch should give the fetch of the client, else the global one', () => {
    it.each([
        ['the client has a fetch', true],
        ['the client has none', false],
    ])('when %s', (_case, own) => {
        const send = vi.fn((_url: string | Request, _init: RequestInit) => Promise.resolve(new Response('ok')));

        const chosen = own ? new Kit([]).fetch(send) : new Kit([]).fetch();

        expect(chosen).toBe(own ? send : globalThis.fetch);
    });
});
