import { describe, expect, it } from 'vitest';
import JsonParser from '@Http/Parsers/JsonParser';

describe('JsonParser.wrap should forget the body read on trial once it gave it', () => {
    it('when the same response is wrapped twice', async () => {
        const parser = new JsonParser<{ id: number }>();
        const response = new Response('{"id":1}');

        await parser.parse({ response, contentType: '', disposition: '' });
        await parser.wrap(response);

        const again = parser.wrap(response);

        await expect(again).rejects.toHaveProperty('name', 'TypeError');
    });
});
