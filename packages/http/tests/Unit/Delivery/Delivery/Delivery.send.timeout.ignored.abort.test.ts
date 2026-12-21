import { describe, expect, it } from 'vitest';
import Delivery from '@Http/Delivery/Delivery';
import FetchTransport from '@Http/Transport/FetchTransport';

describe('Delivery.send should reject with the reason of the caller', () => {
    it('when the caller aborts a timed attempt whose fetch ignores the signal', async () => {
        const never = (): Promise<Response> =>
            new Promise<Response>(() => {
                // ignores the signal and never settles
            });
        const controller = new AbortController();
        const sending = Delivery.send(
            { url: 'https://api.example.com/slow', init: { signal: controller.signal } },
            10_000,
            new FetchTransport(null, never)
        );
        const outcome = expect(sending).rejects.toHaveProperty('name', 'AbortError');

        controller.abort();

        await outcome;
    });
});
