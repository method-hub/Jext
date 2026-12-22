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

const drain = async (subscription: Subscription, init: RequestInit = {}, settings = {}): Promise<unknown[]> => {
    const events: unknown[] = [];

    for await (const event of subscription.stream('/events', init, { reconnect: { retries: 0 }, ...settings })) {
        events.push(event);
    }

    return events;
};

describe('Subscription.stream should reconnect with Last-Event-ID', () => {
    it('after a drop, once the server has sent an id', async () => {
        let sent = false;
        const dropped = new ReadableStream<Uint8Array>({
            pull(controller) {
                if (sent) {
                    controller.error(new Error('connection lost'));

                    return;
                }

                sent = true;
                controller.enqueue(new TextEncoder().encode('id: 5\ndata: one\n\n'));
            },
        });
        const kernel = kernelOf(sse(dropped), new Response(null, { status: 204 }));

        const events = await drain(new Subscription(kernel), {}, { reconnect: { retries: 1, delay: 0 } });

        expect(events).toMatchObject([{ data: 'one' }]);
        expect(kernel.calls).toHaveLength(2);
        expect(new Headers(kernel.calls[1].headers).get('Last-Event-ID')).toBe('5');
    });
});
