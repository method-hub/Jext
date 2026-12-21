import { describe, expect, it, vi } from 'vitest';
import { http } from '@metapraxis/jext-http';

describe('Http.get should read an untyped response once when JSON is its last candidate', () => {
    it.each([
        { bytes: new Uint8Array([0xef, 0xbb, 0xbf, 0x30]), expected: 0 },
        { bytes: new Uint8Array([0xff, 0x00, 0xc0]), expected: new Uint8Array([0xff, 0x00, 0xc0]).buffer },
        { bytes: new Uint8Array(0), expected: null },
    ])('when the response contains $bytes', async ({ bytes, expected }) => {
        const response = new Response(bytes);
        const clone = vi.spyOn(response, 'clone');
        const api = http.extend({ fetch: () => Promise.resolve(response) });

        const result = await api.get('/body');

        expect(result.error).toBeNull();
        expect(result.data).toStrictEqual(expected);
        expect(result.response).toBe(response);
        expect(response.bodyUsed).toBe(true);
        expect(clone).not.toHaveBeenCalled();
    });
});
