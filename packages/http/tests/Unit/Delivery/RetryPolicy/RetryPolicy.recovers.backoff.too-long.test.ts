import { describe, expect, it } from 'vitest';
import RetryPolicy from '@Http/Delivery/RetryPolicy';

describe('RetryPolicy.recovers should not repeat the attempt', () => {
    it('when the backoff grows longer than a timer holds', () => {
        const policy = new RetryPolicy({ limit: 5, delay: 2 ** 30 }, 'GET');

        const repeated = policy.recovers(3, new TypeError('fetch failed'));

        expect(repeated).toBe(false);
    });
});
