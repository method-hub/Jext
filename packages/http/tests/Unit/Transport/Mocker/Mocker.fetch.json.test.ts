import { describe, expect, it } from 'vitest';
import Mocker from '@Http/Transport/Mocker';

describe('Mocker.fetch should answer a value as JSON with status 200', () => {
    it('when the route answers an array', async () => {
        const mocker = new Mocker({ 'GET /users': [{ id: 1 }] });

        const response = await mocker.fetch('https://api.example.com/users?page=2', { method: 'GET' });

        expect(response.status).toBe(200);
        expect(response.headers.get('Content-Type')).toContain('application/json');
        expect(await response.json()).toEqual([{ id: 1 }]);
    });
});
