/**
 * Scenario I1 · Offline · invariant: recovers
 *
 * What happens: a user on a train loses the network (the requests of the page fail as on a lost connection). The
 * page sends requests while offline: one without retries, five with `retry: { limit: 5, delay: 150 }`. 400 ms later
 * the network is back.
 *
 * What must hold: a request without retries resolves at once with an error of status 0 (never a rejection), and every
 * request with retries ends with data after the network returns.
 *
 * Why: offline is the normal state of a phone; the app has to see it as a result it can show, and recover by itself.
 *
 * Covers: HTTP-RES-01, HTTP-RES-03, HTTP-REL-02 · plugins: retry · browsers: Chromium, Firefox, WebKit
 */
import { afterEach, describe, expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import { http } from '@metapraxis/jext-http';
import { retry } from '@metapraxis/jext-http/retry';

declare module 'vitest/browser' {
    interface BrowserCommands {
        setOffline: (offline: boolean) => Promise<void>;
    }
}

describe('Offline should give a result at once and recover when the network returns', () => {
    it('when the network is off for 400 ms', async () => {
        const api = http.extend({ use: [retry] });

        await commands.setOffline(true);
        const plain = api.get('/__test/echo?case=plain');
        const retried = Array.from({ length: 5 }, (_, id) =>
            api.get(`/__test/echo?case=${id}`).retry({ limit: 5, delay: 150 })
        );

        setTimeout(() => void commands.setOffline(false), 400);

        const results = await Promise.all([plain, ...retried]);

        expect(results[0].error?.status).toBe(0);
        expect(results.slice(1).map(({ error }) => error)).toEqual([null, null, null, null, null]);
    });

    afterEach(async () => {
        await commands.setOffline(false);
    });
});
