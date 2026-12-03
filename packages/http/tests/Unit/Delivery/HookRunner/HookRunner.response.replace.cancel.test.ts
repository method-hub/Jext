import { describe, expect, it } from 'vitest';
import HookRunner from '@Http/Delivery/HookRunner';

describe('HookRunner.response should cancel the body of the response a hook replaced', () => {
    it('when a hook returns another response', async () => {
        let cancelled = false;
        const original = new Response(
            new ReadableStream({
                cancel() {
                    cancelled = true;
                },
            })
        );
        const runner = new HookRunner({ afterResponse: [() => new Response('second')] });

        await runner.response(original, { url: 'https://api.example.com/x', init: {} });

        expect(cancelled).toBe(true);
    });
});
