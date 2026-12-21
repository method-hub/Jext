/**
 * Scenario I2 · Cors · invariant: contained
 *
 * What happens: a page calls an API on another origin. One endpoint sends no CORS headers at all (a forgotten proxy
 * rule); another allows the origin but does not expose its `X-Total` header.
 *
 * What must hold: the blocked request resolves with an error of status 0, never a rejection; the allowed one gives its
 * data, and the header it did not expose reads as `null` without breaking the result.
 *
 * Why: CORS errors are the most common failure of a browser client and the hardest to see; they must arrive as a
 * normal result the app can handle.
 *
 * Covers: HTTP-RES-01, HTTP-RES-03, HTTP-RES-06 · browsers: Chromium, Firefox, WebKit
 */
import { describe, expect, it } from 'vitest';
import { http } from '@metapraxis/jext-http';

describe('Cors should turn a blocked request into a result and keep an allowed one whole', () => {
    it('when one endpoint sends no CORS headers and another hides a header', async () => {
        const { data: other } = await http.get<{ origin: string }>('/__test/scenario/origin');
        const requests = [http.get(`${other?.origin}/closed`), http.get<{ other: boolean }>(`${other?.origin}/open`)];

        const [blocked, allowed] = await Promise.all(requests);

        expect(blocked.data).toBeNull();
        expect(blocked.error?.status).toBe(0);
        expect(allowed.data).toEqual({ other: true });
        expect(allowed.response?.headers.get('X-Total')).toBeNull();
    });
});
