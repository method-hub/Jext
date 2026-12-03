import { describe, expect, it } from 'vitest';
import { http } from '@metapraxis/jext-http';
import { mock } from '@metapraxis/jext-http/mock';

describe('http should return an error that names the request no route matches', () => {
    it('when the mock has no route for it', async () => {
        const api = http.extend({ use: [mock({ 'GET /users': [] })] });

        const { error } = await api.post('/users').body({ name: 'Alice' });

        expect(error?.status).toBe(0);
        expect(error?.message).toBe('No mock for POST /users');
    });
});
