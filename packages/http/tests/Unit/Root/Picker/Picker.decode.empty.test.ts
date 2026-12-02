import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Picker from '@Http/Root/Picker';
import EmptyParser from '@Http/Parsers/EmptyParser';
import JsonParser from '@Http/Parsers/JsonParser';

describe('Picker.decode should return null without calling the chosen decoder', () => {
    let json: JsonParser<unknown>;
    let wrap: MockInstance;

    beforeEach(() => {
        json = new JsonParser<unknown>();
        wrap = vi.spyOn(json, 'wrap');
    });

    it('when the response has no body', async () => {
        const picker = new Picker(new EmptyParser(), { json });
        const response = new Response(null, { status: 204 });

        const data = await picker.decode(response, 'json');

        expect(data).toBeNull();
        expect(wrap).not.toHaveBeenCalled();
    });

    afterEach(() => vi.restoreAllMocks());
});
