import { describe, expect, it, vi } from 'vitest';
import Kit from '@Http/Root/Kit';
import type { Extension } from '@Http/Contract/Extension';

describe('Kit.hook should hand the hooks, the request and the sender to the plugin', () => {
    it('when the hooks plugin is installed', async () => {
        const answer = new Response('ok');
        const hook = vi.fn<NonNullable<Extension['hook']>>().mockResolvedValue(answer);
        const kit = new Kit([], [{ name: 'hooks', hook }]);
        const send = (): Promise<Response> => Promise.resolve(new Response('ok'));
        const hooks = [{ beforeRequest: [] }];
        const request = { url: 'https://api.example.com/users', init: {} };

        const response = await kit.hook(hooks, request, send);

        expect(response).toBe(answer);
        expect(hook).toHaveBeenCalledWith(hooks, request, send);
    });
});
