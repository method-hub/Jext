import { describe, expect, it, vi } from 'vitest';
import type { Sharing } from '@Http/Contract/Sharing';
import Inflight from '@Http/Delivery/Inflight';

describe('Inflight.clear should clear the sharing of the next plugin', () => {
    it('when another plugin shares requests after dedupe', () => {
        const clear = vi.fn<Sharing['clear']>();
        const inflight = new Inflight({ share: () => Promise.resolve(new Response()), clear });

        inflight.clear();

        expect(clear).toHaveBeenCalledTimes(1);
    });
});
