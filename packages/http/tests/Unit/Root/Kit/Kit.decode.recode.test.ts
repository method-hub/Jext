import { describe, expect, it } from 'vitest';
import Kit from '@Http/Root/Kit';
import TextParser from '@Http/Parsers/TextParser';

describe('Kit.decode should decode the response the recode of a plugin returns', () => {
    it('when a plugin adds recode', async () => {
        const recoded = new Response('after', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
        const kit = new Kit([{ decoder: new TextParser(), rank: 120 }]).with([
            { name: 'charset', recode: () => Promise.resolve(recoded) },
        ]);
        const response = new Response('before', { headers: { 'Content-Type': 'text/plain; charset=koi8-r' } });

        const data = await kit.decode(response);

        expect(data).toEqual('after');
    });
});
