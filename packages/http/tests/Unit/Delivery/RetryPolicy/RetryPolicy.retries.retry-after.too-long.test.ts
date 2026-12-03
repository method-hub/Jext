import { describe, expect, it } from 'vitest';
import RetryPolicy from '@Http/Delivery/RetryPolicy';

describe('RetryPolicy.retries should not repeat the attempt', () => {
    it.each(['2147484', 'Fri, 01 Jan 9999 00:00:00 GMT'])(
        'when Retry-After asks to wait longer than a timer holds: %s',
        (retryAfter) => {
            const policy = new RetryPolicy(2, 'GET');
            const response = new Response(null, { status: 503, headers: { 'Retry-After': retryAfter } });

            const repeated = policy.retries(1, response);

            expect(repeated).toBe(false);
        }
    );
});
