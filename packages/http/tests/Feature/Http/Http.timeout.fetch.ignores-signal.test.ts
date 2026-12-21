import { describe, expect, it } from 'vitest';
import { http } from '@metapraxis/jext-http';

describe('http should end the request with a timeout error', () => {
    it('when the fetch of the client ignores the signal and never settles', async () => {
        const api = http.extend({
            fetch: () =>
                new Promise<Response>(() => {
                    // a fetch of the app that ignores the signal and never settles
                }),
        });
        const request = api.get('https://api.example.com/users').timeout(200);
        const started = Date.now();

        const { data, error } = await request;

        expect(data).toBeNull();
        expect(error).toHaveProperty('status', 0);
        expect(error?.message).toBe('The request timed out after 200 ms');
        expect(Date.now() - started).toBeLessThan(1000);
    });
});
