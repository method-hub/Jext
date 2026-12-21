import { describe, expect, it } from 'vitest';
import RetryPolicy from '@Http/Delivery/RetryPolicy';

describe('RetryPolicy.retries should not repeat the attempt', () => {
    it.each(['61', '86400', '2147484', new Date(Date.now() + 120_000).toUTCString(), 'Fri, 01 Jan 9999 00:00:00 GMT'])(
        'when Retry-After asks to wait longer than 60 seconds: %s',
        (retryAfter) => {
            const policy = new RetryPolicy(2, 'GET');
            const response = new Response(null, { status: 503, headers: { 'Retry-After': retryAfter } });

            const repeated = policy.retries(1, response);

            expect(repeated).toBe(false);
        }
    );
});
