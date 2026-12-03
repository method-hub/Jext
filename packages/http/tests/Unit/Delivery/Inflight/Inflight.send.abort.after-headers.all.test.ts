import { describe, expect, it } from 'vitest';
import Inflight from '@Http/Delivery/Inflight';

describe('Inflight.send should abort the shared request after its headers', () => {
    it('when the only caller aborts while the body is still coming', async () => {
        const inflight = new Inflight();
        let shared = null as AbortSignal | null;
        // The body never ends: only the abort of the shared request stops it
        const body = new ReadableStream<Uint8Array>({ start: (controller) => controller.enqueue(new Uint8Array([1])) });
        const start = (signal: AbortSignal): Promise<Response> => {
            shared = signal;

            return Promise.resolve(new Response(body));
        };
        const controller = new AbortController();
        const response = await inflight.send('k', controller.signal, start);

        controller.abort();

        expect(response.status).toBe(200);
        expect(shared?.aborted).toBe(true);
    });
});
