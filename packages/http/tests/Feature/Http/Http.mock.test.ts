import { describe, expect, it } from 'vitest';
import { http } from '@metapraxis/jext-http';
import { mock } from '@metapraxis/jext-http/mock';

/** A user of the API. */
interface User {
    id: number;
    name: string;
}

describe('http should answer from the routes of the mock without the network', () => {
    it('when the client has a baseUrl, headers and a route with a parameter', async () => {
        const api = http.extend({
            baseUrl: 'https://api.example.com/v2',
            headers: { 'X-Client': 'test' },
            use: [
                mock({
                    'GET /v2/users/:id': ({ params, request }) => ({
                        id: Number(params.id),
                        name: request.headers.get('X-Client') ?? '',
                    }),
                }),
            ],
        });

        const result = await api.get<User>('/users/7');

        expect(result).toEqual({
            data: { id: 7, name: 'test' },
            error: null,
            response: expect.any(Response) as Response,
        });
    });
});
