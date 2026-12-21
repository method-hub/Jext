import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Delivery from '@Http/Delivery/Delivery';
import type { Transport } from '@Http/Contract/Transport';
import Retrying from '@Http/Delivery/Retrying';
import FetchTransport from '@Http/Transport/FetchTransport';

describe('Retrying.send should not repeat the request', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        fetch = vi.spyOn(globalThis, 'fetch').mockImplementation(
            (_url, init) =>
                new Promise<Response>((_resolve, reject) => {
                    const signal = init?.signal as AbortSignal;

                    signal.addEventListener('abort', () => {
                        const { name } = signal.reason as DOMException;

                        reject(new DOMException('The attempt was stopped', name));
                    });
                })
        );
    });

    it('when the attempt timed out and retries are on', async () => {
        const timed: Transport = { send: (url, init) => Delivery.send({ url, init }, 20, new FetchTransport()) };

        const sending = Retrying.send({ url: 'https://api.example.com/slow', init: {} }, { limit: 2, delay: 0 }, timed);

        await expect(sending).rejects.toHaveProperty('name', 'TimeoutError');
        expect(fetch).toHaveBeenCalledTimes(1);
    });

    afterEach(() => vi.restoreAllMocks());
});
