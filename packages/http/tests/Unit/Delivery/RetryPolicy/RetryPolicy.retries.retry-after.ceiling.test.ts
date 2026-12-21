import { describe, expect, it } from 'vitest';
import RetryPolicy from '@Http/Delivery/RetryPolicy';

describe('RetryPolicy.retries should repeat the attempt', () => {
    it('when Retry-After asks for exactly 60 seconds, the ceiling', () => {
        const policy = new RetryPolicy(2, 'GET');
        const response = new Response(null, { status: 503, headers: { 'Retry-After': '60' } });

        const repeated = policy.retries(1, response);

        expect(repeated).toBe(true);
    });
});
