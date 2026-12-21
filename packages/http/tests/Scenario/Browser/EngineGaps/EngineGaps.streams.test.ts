/**
 * Scenario I4 · EngineGaps · invariant: streams
 *
 * What happens: the same page code runs in three engines that differ in streams: it reads an NDJSON stream that
 * arrives over 200 ms, and it uploads a `ReadableStream` body, which some engines cannot send over HTTP/1.1.
 *
 * What must hold: the NDJSON lines arrive whole and in order in every engine; the stream upload either succeeds or
 * resolves with an error within 2 s, in every engine, and never hangs or rejects.
 *
 * Why: users run all three engines; a feature that hangs in one of them is a bug report from every iPhone.
 *
 * Covers: HTTP-NFR-05, HTTP-STR-07, HTTP-REQ-05 · plugins: ndjson · browsers: Chromium, Firefox, WebKit
 */
import { describe, expect, it } from 'vitest';
import { http } from '@metapraxis/jext-http';
import { ndjson } from '@metapraxis/jext-http/ndjson';

describe('EngineGaps should read streams and send stream bodies alike in every engine', () => {
    it('when an NDJSON stream is read and a stream body is uploaded', async () => {
        const api = http.extend({ use: [ndjson] });
        const lines: number[] = [];
        const body = new ReadableStream<Uint8Array>({
            start(controller) {
                controller.enqueue(new TextEncoder().encode('{"chunk":1}'));
                controller.close();
            },
        });
        const limit = new Promise<'hung'>((resolve) => setTimeout(() => resolve('hung'), 2000));

        for await (const { line } of api.ndjson<{ line: number }>('/__test/scenario/lines?count=10')) {
            lines.push(line);
        }

        const upload = await Promise.race([api.post('/__test/echo').body(body), limit]);

        expect(lines).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
        expect(upload).not.toBe('hung');
    });
});
