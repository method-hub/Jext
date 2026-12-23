import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import JsonParser from '@Http/Parsers/JsonParser';
import TextParser from '@Http/Parsers/TextParser';

describe('Http.send should detect the format of a 2xx body', () => {
    let kit: Kit;

    beforeEach(() => {
        kit = new Kit([
            { decoder: new JsonParser(), rank: 10, formats: ['json'] },
            { decoder: new TextParser(), rank: 120, formats: ['text'] },
        ]);
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            new Response('plain', { status: 200, headers: { 'Content-Type': 'text/plain' } })
        );
    });

    it('when only errorAs is set', async () => {
        const http = new Http(kit);

        const { data } = await http.send<unknown>('https://api.example.com/x', {}, { errorAs: 'json' });

        expect(data).toBe('plain');
    });

    afterEach(() => vi.restoreAllMocks());
});
