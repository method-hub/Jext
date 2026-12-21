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

describe('Subscription.stream should end the loop without an error', () => {
    it('when the stream ends after its events', async () => {
        const kernel = kernelOf(sse('data: one\n\ndata: two\n\n'));

        const events = (await drain(new Subscription(kernel))) as { data: string }[];

        expect(events.map((event) => event.data)).toEqual(['one', 'two']);
        expect(kernel.calls).toHaveLength(1);
    });
});
