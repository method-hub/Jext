import { describe, expect, it } from 'vitest';
import Kit from '@Http/Root/Kit';
import TextParser from '@Http/Parsers/TextParser';

describe('Kit.decode should decode the response as it came', () => {
    it('when no plugin adds recode', async () => {
        const kit = new Kit([{ decoder: new TextParser(), rank: 120 }]);
        const response = new Response('body', { headers: { 'Content-Type': 'text/plain; charset=koi8-r' } });

        const data = await kit.decode(response);

        expect(data).toEqual('body');
    });
});
