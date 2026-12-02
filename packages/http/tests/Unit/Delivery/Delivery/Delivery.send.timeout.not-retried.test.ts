import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Delivery from '@Http/Delivery/Delivery';
import FetchTransport from '@Http/Transport/FetchTransport';

describe('Delivery.send should not repeat the request', () => {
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
        const sending = Delivery.send(
            { url: 'https://api.example.com/slow', init: {} },
            { timeout: 20, retry: { limit: 2, delay: 0 } },
            new FetchTransport()
        );

        await expect(sending).rejects.toHaveProperty('name', 'TimeoutError');
        expect(fetch).toHaveBeenCalledTimes(1);
    });

    afterEach(() => vi.restoreAllMocks());
});
