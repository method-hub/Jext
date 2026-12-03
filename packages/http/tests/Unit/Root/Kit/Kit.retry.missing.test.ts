import { describe, expect, it } from 'vitest';
import Kit from '@Http/Root/Kit';
import type { Transport } from '@Http/Contract/Transport';

describe('Kit.retry should throw an HttpError that names the retry plugin', () => {
    it('when the retry plugin is not installed', () => {
        const kit = new Kit([]);
        const transport: Transport = { send: () => Promise.resolve(new Response('ok')) };

        const retry = (): Promise<Response> => kit.retry({ url: 'https://api.example.com', init: {} }, 1, transport);

        expect(retry).toThrow('No plugin adds "retry"');
    });
});
