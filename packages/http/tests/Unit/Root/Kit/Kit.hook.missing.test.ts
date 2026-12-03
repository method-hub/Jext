import { describe, expect, it } from 'vitest';
import Kit from '@Http/Root/Kit';

describe('Kit.hook should throw an HttpError that names the hooks plugin', () => {
    it('when the hooks plugin is not installed', () => {
        const kit = new Kit([]);
        const send = (): Promise<Response> => Promise.resolve(new Response('ok'));

        const hook = (): Promise<Response> => kit.hook([{}], { url: 'https://api.example.com', init: {} }, send);

        expect(hook).toThrow('No plugin adds "hooks"');
    });
});
