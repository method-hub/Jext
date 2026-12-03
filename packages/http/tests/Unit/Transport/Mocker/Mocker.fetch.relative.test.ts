import { describe, expect, it } from 'vitest';
import Mocker from '@Http/Transport/Mocker';

describe('Mocker.fetch should answer a relative URL', () => {
    it('when the client has no baseUrl and Node has no page to resolve it against', async () => {
        const mocker = new Mocker({ 'GET /users': ['Alice'] });

        const response = await mocker.fetch('/users', {});

        expect(await response.json()).toEqual(['Alice']);
    });
});
