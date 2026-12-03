import { describe, expect, it } from 'vitest';
import Mocker from '@Http/Transport/Mocker';

describe('Mocker.fetch should answer with the first route whose method and path match', () => {
    it.each([
        ['GET', 'list'],
        ['DELETE', 'removed'],
        ['PUT', 'any'],
    ])('when the method is %s', async (method, expected) => {
        const mocker = new Mocker({ 'GET /users': 'list', 'delete /users': 'removed', '/users': 'any' });

        const response = await mocker.fetch('https://api.example.com/users/', { method });

        expect(await response.json()).toBe(expected);
    });
});
