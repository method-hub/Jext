import { describe, expect, it } from 'vitest';
import { http } from '@metapraxis/jext-http';
import { decoder } from '@metapraxis/jext-http/decoder';

describe('Http.get should preserve decoder priority on an untyped response', () => {
    it.each([
        { text: '42', expected: 42 },
        { text: 'hello', expected: 'custom:hello' },
    ])('when a later decoder accepts the body containing $text', async ({ text, expected }) => {
        const response = new Response(new TextEncoder().encode(text));
        const custom = decoder({
            name: 'custom',
            accepts: ({ response: candidate }) => candidate === response && !candidate.bodyUsed,
            read: async (candidate) => `custom:${await candidate.text()}`,
        });
        const api = http.extend({ use: [custom], fetch: () => Promise.resolve(response) });

        const result = await api.get('/body');

        expect(result.error).toBeNull();
        expect(result.data).toBe(expected);
    });
});
