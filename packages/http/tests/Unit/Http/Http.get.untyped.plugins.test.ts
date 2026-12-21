import { describe, expect, it, vi } from 'vitest';
import { http } from '@metapraxis/jext-http';
import { all } from '@metapraxis/jext-http/all';

describe('Http.get should read an untyped response once with every plugin installed', () => {
    it('when the body without Content-Type is JSON', async () => {
        const response = new Response(new TextEncoder().encode('{"id":1}'));
        const clone = vi.spyOn(response, 'clone');
        const api = http.extend({ use: all, fetch: () => Promise.resolve(response) });

        const result = await api.get<{ id: number }>('/body');

        expect(result.error).toBeNull();
        expect(result.data).toEqual({ id: 1 });
        expect(clone).not.toHaveBeenCalled();
    });
});
