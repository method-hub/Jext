import { describe, expect, it } from 'vitest';
import { http } from '@metapraxis/jext-http';
import { mock } from '@metapraxis/jext-http/mock';

describe('http should turn an error status of the mock into an HttpError with its body', () => {
    it('when the route answers 404 with JSON', async () => {
        const api = http.extend({
            use: [mock({ '/users/:id': () => Response.json({ error: 'not found' }, { status: 404 }) })],
        });

        const { error } = await api.get('/users/1');

        expect(error?.status).toBe(404);
        expect(error?.data).toEqual({ error: 'not found' });
    });
});
