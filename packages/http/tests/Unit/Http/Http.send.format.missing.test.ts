import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import TextParser from '@Http/Parsers/TextParser';

describe('Http.send should return an HttpError that names the plugin to install', () => {
    beforeEach(() => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            new Response('id\n1', { headers: { 'Content-Type': 'text/csv' } })
        );
    });

    it('when the format is read by no installed plugin', async () => {
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 120, formats: ['text'] }]));

        const { data, error } = await http.send<string[][]>('https://api.example.com/report', {}, { format: 'csv' });

        expect(data).toBeNull();
        expect(error?.message).toContain('No plugin adds "csv"');
    });

    afterEach(() => vi.restoreAllMocks());
});
