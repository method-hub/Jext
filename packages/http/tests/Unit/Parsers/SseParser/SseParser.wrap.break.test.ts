import { describe, expect, it } from 'vitest';
import SseParser from '@Http/Parsers/SseParser';

describe('SseParser.wrap should cancel the body', () => {
    it('when the loop stops after the first event', async () => {
        let cancelled = false;
        const body = new ReadableStream<Uint8Array>({
            pull(controller) {
                controller.enqueue(new TextEncoder().encode('data: a\n\n'));
            },
            cancel() {
                cancelled = true;
            },
        });
        const parser = new SseParser();
        const events = (await parser.wrap(new Response(body)))[Symbol.asyncIterator]();

        await events.next();
        await events.return?.();

        expect(cancelled).toBe(true);
    });
});
