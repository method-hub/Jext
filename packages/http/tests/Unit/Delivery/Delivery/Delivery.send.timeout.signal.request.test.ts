import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Delivery from '@Http/Delivery/Delivery';
import FetchTransport from '@Http/Transport/FetchTransport';

describe('Delivery.send should reject with an AbortError', () => {
    beforeEach(() => {
        vi.spyOn(globalThis, 'fetch').mockImplementation(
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

    it('when the signal of a Request object aborts before the timeout', async () => {
        const controller = new AbortController();
        const request = new Request('https://api.example.com/slow', { signal: controller.signal });
        const sending = Delivery.send({ url: request, init: {} }, { timeout: 5000 }, new FetchTransport());

        controller.abort();

        await expect(sending).rejects.toHaveProperty('name', 'AbortError');
    });

    afterEach(() => vi.restoreAllMocks());
});
