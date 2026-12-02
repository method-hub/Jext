import { describe, expect, it } from 'vitest';
import Kit from '@Http/Root/Kit';
import JsonParser from '@Http/Parsers/JsonParser';
import TextParser from '@Http/Parsers/TextParser';

describe('Kit.decode should ask the decoders in the order of their rank', () => {
    it('when a decoder with a lower rank is given after one with a higher rank', async () => {
        const kit = new Kit([
            { decoder: new TextParser(), rank: 120 },
            { decoder: new JsonParser<{ id: number }>(), rank: 10 },
        ]);
        const response = new Response('{"id":1}', { headers: { 'Content-Type': 'application/json' } });

        const data = await kit.decode(response);

        expect(data).toEqual({ id: 1 });
    });
});
