import { describe, expect, it } from 'vitest';
import RetryPolicy from '@Http/Delivery/RetryPolicy';

describe('RetryPolicy.retries should repeat the attempt', () => {
    it('when Retry-After asks for the longest wait a timer holds', () => {
        const policy = new RetryPolicy(2, 'GET');
        const response = new Response(null, { status: 503, headers: { 'Retry-After': '2147483' } });

        const repeated = policy.retries(1, response);

        expect(repeated).toBe(true);
    });
});
