import { describe, expect, it } from 'vitest';
import Mocker from '@Http/Transport/Mocker';

describe('Mocker.fetch should give the handler the request with its body and headers', () => {
    it('when a POST sends JSON', async () => {
        const mocker = new Mocker({
            'POST /users': async ({ request, url }) => ({
                body: (await request.json()) as unknown,
                token: request.headers.get('Authorization'),
                search: url.search,
            }),
        });
        const init = { method: 'POST', body: '{"name":"Alice"}', headers: { Authorization: 'Bearer abc' } };

        const response = await mocker.fetch('https://api.example.com/users?draft=1', init);

        expect(await response.json()).toEqual({ body: { name: 'Alice' }, token: 'Bearer abc', search: '?draft=1' });
    });
});
