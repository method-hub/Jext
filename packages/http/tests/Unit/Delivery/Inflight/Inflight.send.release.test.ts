import { describe, expect, it, vi } from 'vitest';
import Inflight from '@Http/Delivery/Inflight';

describe('Inflight.send should stop listening to the signal of the caller', () => {
    it('when the body of the shared response is read to its end', async () => {
        const inflight = new Inflight();
        const controller = new AbortController();
        const remove = vi.spyOn(controller.signal, 'removeEventListener');
        let shared = null as AbortSignal | null;
        const start = (signal: AbortSignal): Promise<Response> => {
            shared = signal;

            return Promise.resolve(new Response('ok'));
        };
        const response = await inflight.send('k', controller.signal, start);
        const text = await response.text();

        await vi.waitFor(() => expect(remove).toHaveBeenCalledWith('abort', expect.any(Function)));

        controller.abort();

        expect(text).toBe('ok');
        expect(shared?.aborted).toBe(false);
    });
});
