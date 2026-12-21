import { describe, expect, it } from 'vitest';
import type { Kernel } from '@Http/Contract/Kernel';
import HttpError from '@Http/Error/HttpError';
import Subscription from '@Http/Delivery/Subscription';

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
    it('when the server answers 204', async () => {
        const kernel = kernelOf(new Response(null, { status: 204 }));

        const events = await drain(new Subscription(kernel));

        expect(events).toEqual([]);
        expect(kernel.calls).toHaveLength(1);
    });
});
