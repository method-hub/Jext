import { describe, expect, it, vi } from 'vitest';
import Kit from '@Http/Root/Kit';
import type { Extension } from '@Http/Contract/Extension';
import type { Transport } from '@Http/Contract/Transport';

describe('Kit.retry should hand the request, the retries and the transport to the plugin', () => {
    it('when the retry plugin is installed', async () => {
        const answer = new Response('ok');
        const retry = vi.fn<NonNullable<Extension['retry']>>().mockResolvedValue(answer);
        const kit = new Kit([], [{ name: 'retry', retry }]);
        const transport: Transport = { send: () => Promise.resolve(new Response('ok')) };
        const request = { url: 'https://api.example.com/users', init: {} };

        const response = await kit.retry(request, 2, transport);

        expect(response).toBe(answer);
        expect(retry).toHaveBeenCalledWith(request, 2, transport);
    });
});
