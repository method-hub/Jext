import { describe, expect, it } from 'vitest';
import type { Kernel } from '@Http/Contract/Kernel';
import HttpError from '@Http/Error/HttpError';
import Subscription from '@Http/Delivery/Subscription';

const sse = (body: BodyInit | null, status = 200, type = 'text/event-stream'): Response =>
    new Response(body, { status, headers: { 'Content-Type': type } });

const kernelOf = (...responses: Response[]): Kernel & { calls: RequestInit[] } => {
    const calls: RequestInit[] = [];

    return {
        calls,
        exchange: (_url, init) => {
            calls.push(init);

            return Promise.resolve(responses.shift() as Response);
        },
        failure: (response) =>
            Promise.resolve(new HttpError('failed', { status: response.status, response, data: null })),
    };
};

describe('Subscription.stream should end the loop without an error', () => {
    it('when the caller aborts the request', async () => {
        const abort = new AbortController();
        let sent = false;
        const body = new ReadableStream<Uint8Array>({
            pull(controller) {
                if (sent) {
                    controller.error(new Error('aborted'));

                    return;
                }

                sent = true;
                controller.enqueue(new TextEncoder().encode('data: one\n\n'));
            },
        });
        const kernel = kernelOf(sse(body));
        const seen: string[] = [];

        for await (const event of new Subscription(kernel).stream(
            '/events',
            { signal: abort.signal },
            { reconnect: { retries: 0 } }
        )) {
            seen.push(event.data);
            abort.abort();
        }

        expect(seen).toEqual(['one']);
    });
});
