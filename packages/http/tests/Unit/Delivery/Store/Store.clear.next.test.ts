import { describe, expect, it, vi } from 'vitest';
import type { Sharing } from '@Http/Contract/Sharing';
import Store from '@Http/Delivery/Store';

describe('Store.clear should clear the sharing of the next plugin', () => {
    it('when another plugin shares requests after the cache', () => {
        const clear = vi.fn<Sharing['clear']>();
        const store = new Store({ share: () => Promise.resolve(new Response()), clear });

        store.clear();

        expect(clear).toHaveBeenCalledTimes(1);
    });
});
