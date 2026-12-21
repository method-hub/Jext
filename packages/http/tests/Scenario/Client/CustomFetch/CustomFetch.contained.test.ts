/**
 * Scenario H3 · CustomFetch · invariant: contained
 *
 * What happens: an app passes its own `fetch` (a tracing wrapper, a test double, a polyfill) and that function
 * misbehaves: it throws synchronously, rejects with a string, resolves with something that is not a `Response`, or
 * never settles.
 *
 * What must hold: every request resolves with an error result, never a rejected promise; the one that never settles
 * ends by `.timeout(200)` within 400 ms.
 *
 * Why: the custom `fetch` is app code; its bugs must show up as errors in the result, not as unhandled rejections or a
 * page that waits forever.
 *
 * Covers: HTTP-CLI-07, HTTP-RES-01, HTTP-REL-01
 */
import { describe, expect, it } from 'vitest';
import { http } from '@metapraxis/jext-http';

describe('CustomFetch should turn every failure of the fetch of the app into an error result', () => {
    const fetches: Record<string, typeof fetch> = {
        throws: () => {
            throw new Error('tracer crashed');
        },
        // eslint-disable-next-line prefer-promise-reject-errors, @typescript-eslint/prefer-promise-reject-errors -- a fetch of the app may reject with anything
        'rejects-string': () => Promise.reject('offline'),
        'not-a-response': () => Promise.resolve({ ok: true, status: 200 } as unknown as Response),
        'never-settles': () =>
            new Promise<Response>(() => {
                // never settles
            }),
    };

    it.each(Object.keys(fetches))('when the fetch %s', async (name) => {
        const api = http.extend({ fetch: fetches[name] });
        const started = performance.now();

        const limit = new Promise<{ data: 'hung'; error: null }>((resolve) =>
            setTimeout(() => resolve({ data: 'hung', error: null }), 1000).unref()
        );

        const result = await Promise.race([api.get('https://api.example.org/users').timeout(200), limit]);

        expect(result.data).toBeNull();
        expect(result.error).toHaveProperty('name', 'HttpError');
        expect(performance.now() - started).toBeLessThan(400);
    });
});
