import { describe, expect, it } from 'vitest';
import Kit from '@Http/Root/Kit';
import TextParser from '@Http/Parsers/TextParser';
import CsvParser from '@Http/Parsers/CsvParser';

describe('Kit.decode should place the decoder of a plugin by its rank', () => {
    it('when the plugin decoder ranks before the text decoder of the core', async () => {
        const kit = new Kit([{ decoder: new TextParser(), rank: 120 }]).with([
            { name: 'csv', parsers: [{ decoder: new CsvParser(), rank: 90, formats: ['csv'] }] },
        ]);
        const response = new Response('id\n1', { headers: { 'Content-Type': 'text/csv' } });

        const data = await kit.decode(response);

        expect(data).toEqual([['id'], ['1']]);
    });
});
