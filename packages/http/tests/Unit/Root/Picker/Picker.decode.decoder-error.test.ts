import { describe, expect, it } from 'vitest';
import Picker from '@Http/Root/Picker';
import EmptyParser from '@Http/Parsers/EmptyParser';
import JsonParser from '@Http/Parsers/JsonParser';

describe('Picker.decode should reject with the error of the chosen decoder', () => {
    it('when the body is not valid in the chosen format', async () => {
        const decoders = { json: new JsonParser() };
        const picker = new Picker(new EmptyParser(), decoders);
        const response = new Response('<html></html>', { headers: { 'Content-Type': 'text/html' } });

        const decoding = picker.decode(response, 'json');

        await expect(decoding).rejects.toHaveProperty('name', 'SyntaxError');
    });
});
