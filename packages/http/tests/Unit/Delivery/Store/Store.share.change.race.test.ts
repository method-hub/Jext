import { describe, expect, it, vi } from 'vitest';
import Store from '@Http/Delivery/Store';

describe('Store.share should not store a response asked for before a change', () => {
    it('when a GET sent before a POST is answered after it', async () => {
        const store = new Store();
        const answers: ((response: Response) => void)[] = [];
        const run = vi.fn((init: RequestInit) =>
            init.method === 'POST'
                ? Promise.resolve(new Response('saved'))
                : new Promise<Response>((resolve) => answers.push(resolve))
        );
        const options = { cache: { ttl: 60_000 } };
        const read = { url: 'https://api.example.com/users', init: {} };
        const before = store.share(read, options, run);

        await vi.waitFor(() => expect(answers).toHaveLength(1));

        await store.share({ url: 'https://api.example.com/users', init: { method: 'POST' } }, {}, run);

        answers[0](new Response('old'));
        await (await before).text();
        const after = store.share(read, options, run);

        await vi.waitFor(() => expect(answers).toHaveLength(2));
        answers[1](new Response('new'));
        expect(await (await after).text()).toBe('new');
    });
});
