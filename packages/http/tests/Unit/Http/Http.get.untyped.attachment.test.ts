import { describe, expect, it } from 'vitest';
import { http } from '@metapraxis/jext-http';
import { binary } from '@metapraxis/jext-http/binary';

describe('Http.get should keep an untyped attachment a file', () => {
    it.each([
        { text: 'not json', expected: Blob },
        { text: '{"id":1}', expected: Object },
    ])('when the attachment without Content-Type contains $text', async ({ text, expected }) => {
        const headers = { 'Content-Disposition': 'attachment; filename="report"' };
        const response = new Response(new TextEncoder().encode(text), { headers });
        const api = http.extend({ use: [binary], fetch: () => Promise.resolve(response) });

        const result = await api.get('/report');

        expect(result.error).toBeNull();
        expect(result.data).toBeInstanceOf(expected);
    });
});
