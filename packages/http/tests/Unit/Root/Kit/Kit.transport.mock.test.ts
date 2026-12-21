import { describe, expect, it } from 'vitest';
import Kit from '@Http/Root/Kit';
import { mock } from '@metapraxis/jext-http/mock';

describe('Kit.transport should send a request through the mock', () => {
    it('when the mock plugin is installed', async () => {
        const kit = new Kit([], [mock({ 'GET /users': ['Alice'] })]);
        const transport = kit.transport('https://api.example.com/users', {});

        const response = await transport.send('https://api.example.com/users', { method: 'GET' });

        expect(await response.json()).toEqual(['Alice']);
    });
});
