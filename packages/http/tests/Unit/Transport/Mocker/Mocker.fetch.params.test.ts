import { describe, expect, it } from 'vitest';
import Mocker from '@Http/Transport/Mocker';

describe('Mocker.fetch should give the handler the parameters of the path', () => {
    it('when the route has :id and the URL has an encoded segment', async () => {
        const mocker = new Mocker({ 'GET /users/:id/tags/:tag': ({ params }) => params });

        const response = await mocker.fetch('https://api.example.com/users/7/tags/a%20b', {});

        expect(await response.json()).toEqual({ id: '7', tag: 'a b' });
    });
});
