import { describe, expect, it } from 'vitest';
import Mocker from '@Http/Transport/Mocker';

describe('Mocker.fetch should return a Response of the route as it is', () => {
    it('when the handler returns a 401 response', async () => {
        const answer = new Response('expired', { status: 401 });
        const mocker = new Mocker({ '/me': () => Promise.resolve(answer) });

        const response = await mocker.fetch('https://api.example.com/me', {});

        expect(response).toBe(answer);
    });
});
