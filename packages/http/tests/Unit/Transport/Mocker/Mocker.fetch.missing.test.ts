import { describe, expect, it } from 'vitest';
import Mocker from '@Http/Transport/Mocker';

describe('Mocker.fetch should reject with an HttpError that names the request', () => {
    it.each([
        ['no route has the path', 'https://api.example.com/posts', 'GET'],
        ['the route has another method', 'https://api.example.com/users', 'POST'],
        ['the route has fewer segments', 'https://api.example.com/users/1/tags', 'GET'],
    ])('when %s', async (_case, url, method) => {
        const mocker = new Mocker({ 'GET /users': [], 'GET /users/:id': {} });

        const fetching = mocker.fetch(url, { method });

        await expect(fetching).rejects.toMatchObject({
            name: 'HttpError',
            status: 0,
            message: `No mock for ${method} ${new URL(url).pathname}`,
        });
    });
});
