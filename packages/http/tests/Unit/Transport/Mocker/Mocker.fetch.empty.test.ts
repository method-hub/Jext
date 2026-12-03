import { describe, expect, it } from 'vitest';
import Mocker from '@Http/Transport/Mocker';

describe('Mocker.fetch should answer 204 without a body', () => {
    it('when the handler returns nothing', async () => {
        const mocker = new Mocker({ 'DELETE /users/:id': () => void 0 });

        const response = await mocker.fetch('https://api.example.com/users/1', { method: 'DELETE' });

        expect(response.status).toBe(204);
        expect(response.body).toBeNull();
    });
});
