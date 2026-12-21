import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Queue from '@Http/Delivery/Queue';

describe('Queue.pace should reject with the reason of the signal', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    it('when the signal aborts while the attempt waits for the rate', async () => {
        const queue = new Queue();
        const rate = { rate: { count: 1, per: 1000 } };
        const controller = new AbortController();

        await queue.pace(rate, null);
        const waiting = queue.pace(rate, controller.signal);
        const outcome = expect(waiting).rejects.toHaveProperty('name', 'AbortError');

        controller.abort();

        await outcome;
        expect(vi.getTimerCount()).toBe(0);
    });

    afterEach(() => {
        vi.useRealTimers();
    });
});
