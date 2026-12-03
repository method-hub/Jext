import { describe, expect, it } from 'vitest';
import Mocker from '@Http/Transport/Mocker';

describe('Mocker.fetch should compare the origin of a route that names one', () => {
    it('when two origins have the same path', async () => {
        const mocker = new Mocker({ 'GET https://auth.example.com/me': 'auth', 'GET /me': 'api' });

        const answers = await Promise.all([
            mocker.fetch('https://auth.example.com/me', {}).then((response) => response.json()),
            mocker.fetch('https://api.example.com/me', {}).then((response) => response.json()),
        ]);

        expect(answers).toEqual(['auth', 'api']);
    });
});
