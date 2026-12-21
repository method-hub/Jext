import { describe, expect, it, vi } from 'vitest';
import Store from '@Http/Delivery/Store';

describe('Store.clear should not store the response of a request sent before it', () => {
    it('when the response arrives after the clear', async () => {
        const store = new Store();
        const answers: ((response: Response) => void)[] = [];
        const run = vi.fn(() => new Promise<Response>((resolve) => answers.push(resolve)));
        const request = { url: 'https://api.example.com/users', init: { method: 'GET' } };
        const before = store.share(request, { cache: { ttl: 60_000 } }, run);

        await vi.waitFor(() => expect(answers).toHaveLength(1));

        store.clear();

        answers[0](new Response('old', { status: 200 }));
        const old = await (await before).text();
        const after = store.share(request, { cache: { ttl: 60_000 } }, run);

        await vi.waitFor(() => expect(answers).toHaveLength(2));
        answers[1](new Response('new', { status: 200 }));
        expect([old, await (await after).text()]).toEqual(['old', 'new']);
    });
});
