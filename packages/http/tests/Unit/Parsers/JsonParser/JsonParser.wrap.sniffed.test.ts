import { describe, expect, it, vi } from 'vitest';
import JsonParser from '@Http/Parsers/JsonParser';

describe('JsonParser.wrap should give the body parse() read on trial without parsing it again', () => {
    it('when the response has no Content-Type and its body is JSON', async () => {
        const parser = new JsonParser<{ id: number }>();
        const response = new Response('{"id":1}');
        const json = vi.spyOn(response, 'json');

        await parser.parse({ response, contentType: '', disposition: '' });

        const data = await parser.wrap(response);

        expect(data).toEqual({ id: 1 });
        expect(json).not.toHaveBeenCalled();
    });
});
