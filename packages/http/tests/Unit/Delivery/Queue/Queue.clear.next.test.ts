import { describe, expect, it, vi } from 'vitest';
import Queue from '@Http/Delivery/Queue';
import type { Sharing } from '@Http/Contract/Sharing';

describe('Queue.clear should clear the next sharing', () => {
    it('when another plugin added a sharing before', () => {
        const clear = vi.fn();
        const next: Sharing = { share: vi.fn(), clear };
        const queue = new Queue(next);

        queue.clear();

        expect(clear).toHaveBeenCalledTimes(1);
    });
});
