import { describe, expect, it } from 'vitest';
import Delivery from '@Http/Delivery/Delivery';
import FetchTransport from '@Http/Transport/FetchTransport';

describe('Delivery.send should reject with a TimeoutError on time', () => {
    it('when the fetch of the app ignores the signal and never settles', async () => {
        const never = (): Promise<Response> =>
            new Promise<Response>(() => {
                // ignores the signal and never settles
            });
        const started = Date.now();

        const sending = Delivery.send(
            { url: 'https://api.example.com/slow', init: {} },
            20,
            new FetchTransport(null, never)
        );

        await expect(sending).rejects.toHaveProperty('name', 'TimeoutError');
        expect(Date.now() - started).toBeLessThan(500);
    });
});
