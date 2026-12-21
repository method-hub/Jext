/**
 * Scenario I3 · UploadProgress · invariant: monotonic
 *
 * What happens: a user uploads a 16 MB video from a page with a progress bar (`onUploadProgress`, sent through
 * `XMLHttpRequest`), and starts a second upload that they cancel half-way.
 *
 * What must hold: on the full upload `loaded` only grows, never passes `total`, and the last event is 100% with the
 * whole body received by the server; the cancelled upload ends with an error caused by an `AbortError`.
 *
 * Why: an upload bar is the one progress users watch closely; a cancel that does not stop the upload wastes their
 * data plan.
 *
 * Covers: HTTP-PRG-01, HTTP-PRG-03, HTTP-REL-04 · plugins: progress · browsers: Chromium, Firefox, WebKit
 */
import { describe, expect, it } from 'vitest';
import { http } from '@metapraxis/jext-http';
import { progress } from '@metapraxis/jext-http/progress';

describe('UploadProgress should only grow, end at 100% and stop on a cancel', () => {
    it('when a 16 MB file is uploaded and a second one is cancelled half-way', async () => {
        const api = http.extend({ use: [progress] });
        const file = new Blob([new Uint8Array(16 * 1024 * 1024)]);
        const reports: { loaded: number; total: number | null }[] = [];
        const cancel = new AbortController();
        const full = api
            .post<{ received: number }>('/__test/echo')
            .body(file)
            .onUploadProgress(({ loaded, total }) => reports.push({ loaded, total: total ?? null }));
        const cancelled = api
            .post('/__test/echo')
            .body(file)
            .signal(cancel.signal)
            .onUploadProgress(({ percent }) => (percent ?? 0) >= 50 && cancel.abort());

        const [done, stopped] = await Promise.all([full, cancelled]);

        const grows = reports.every((report, index) => index === 0 || report.loaded >= reports[index - 1].loaded);
        const within = reports.every(({ loaded, total }) => total === null || loaded <= total);

        expect(grows).toBe(true);
        expect(within).toBe(true);
        expect(reports.at(-1)).toEqual({ loaded: file.size, total: file.size });
        expect(done.data).toMatchObject({ received: file.size });
        expect((stopped.error?.cause as Error | undefined)?.name).toBe('AbortError');
    });
});
