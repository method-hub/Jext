import { describe, expect, it, vi } from 'vitest';
import { http } from '@metapraxis/jext-http';
import { queue } from '@metapraxis/jext-http/queue';

describe('Group.run should stop taking requests once a limited group fails', () => {
    it('when the first request fails before the second can start', async () => {
        const fetch = vi.fn(() => Promise.resolve(new Response(null, { status: 503 })));
        const api = http.extend({ use: [queue], fetch });
        const { data, error } = await api.all([api.get('/first'), api.get('/second')], { limit: 1 });

        expect(data).toBeNull();
        expect(error?.status).toBe(503);
        expect(fetch).toHaveBeenCalledTimes(1);
    });
});
