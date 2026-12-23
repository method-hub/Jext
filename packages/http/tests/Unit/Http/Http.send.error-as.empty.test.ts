import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import JsonParser from '@Http/Parsers/JsonParser';
import TextParser from '@Http/Parsers/TextParser';

describe('Http.send should give null as error.data', () => {
    let kit: Kit;

    beforeEach(() => {
        kit = new Kit([
            { decoder: new JsonParser(), rank: 10, formats: ['json'] },
            { decoder: new TextParser(), rank: 120, formats: ['text'] },
        ]);
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            new Response(null, { status: 404, headers: { 'Content-Type': 'text/plain' } })
        );
    });

    it('when errorAs is set and the error has no body', async () => {
        const http = new Http(kit);

        const { error } = await http.send<unknown>('https://api.example.com/x', {}, { errorAs: 'json' });

        expect(error?.status).toBe(404);
        expect(error?.data).toBeNull();
    });

    afterEach(() => vi.restoreAllMocks());
});
