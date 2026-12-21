import { describe, expect, it } from 'vitest';
import Inflight from '@Http/Delivery/Inflight';

describe('Inflight.key should give different keys', () => {
    it.each([
        ['credentials', { credentials: 'omit' }],
        ['mode', { mode: 'no-cors' }],
        ['cache', { cache: 'no-store' }],
        ['redirect', { redirect: 'manual' }],
    ] satisfies [string, RequestInit][])('when %s of fetch differs', (_name, init: RequestInit) => {
        const base = Inflight.key('https://api.example.com/users', { credentials: 'include' });

        const other = Inflight.key('https://api.example.com/users', { credentials: 'include', ...init });

        expect(other).not.toBe(base);
    });
});
