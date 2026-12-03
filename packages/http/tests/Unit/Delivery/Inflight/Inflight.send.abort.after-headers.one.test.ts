import { describe, expect, it } from 'vitest';
import Inflight from '@Http/Delivery/Inflight';

describe('Inflight.send should go on downloading for the other caller', () => {
    it('when one of two callers aborts after the headers', async () => {
        const inflight = new Inflight();
        let shared = null as AbortSignal | null;
        let finish: () => void = () => {};
        const body = new ReadableStream<Uint8Array>({
            start: (controller) => {
                controller.enqueue(new TextEncoder().encode('o'));

                finish = (): void => {
                    controller.enqueue(new TextEncoder().encode('k'));
                    controller.close();
                };
            },
        });
        const start = (signal: AbortSignal): Promise<Response> => {
            shared = signal;

            return Promise.resolve(new Response(body));
        };
        const controller = new AbortController();
        const responses = await Promise.all([
            inflight.send('k', controller.signal, start),
            inflight.send('k', null, start),
        ]);

        controller.abort();

        finish();
        expect(shared?.aborted).toBe(false);
        expect(await responses[1].text()).toBe('ok');
    });
});
