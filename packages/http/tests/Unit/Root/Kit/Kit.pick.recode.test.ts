import { describe, expect, it, vi } from 'vitest';
import Kit from '@Http/Root/Kit';
import TextParser from '@Http/Parsers/TextParser';

describe('Kit.pick should hand the format of .as() to the recode of a plugin', () => {
    it('when the request names a format', async () => {
        const recoded = new Response('after', { headers: { 'Content-Type': 'text/plain' } });
        const recode = vi.fn((_response: Response, _format?: string) => Promise.resolve(recoded));
        const kit = new Kit([{ decoder: new TextParser(), formats: ['text'] }]).with([{ name: 'charset', recode }]);
        const response = new Response('before', { headers: { 'Content-Type': 'text/plain; charset=koi8-r' } });

        const data = await kit.pick(response, 'text');

        expect(data).toEqual('after');
        expect(recode).toHaveBeenCalledWith(response, 'text');
    });
});
