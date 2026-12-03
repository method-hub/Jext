import { describe, expect, it } from 'vitest';
import NdjsonParser from '@Http/Parsers/NdjsonParser';

describe('NdjsonParser.values should cancel the body', () => {
    it('when the loop stops after the first value', async () => {
        let cancelled = false;
        const body = new ReadableStream<Uint8Array>({
            pull(controller) {
                controller.enqueue(new TextEncoder().encode('{"id":1}\n'));
            },
            cancel() {
                cancelled = true;
            },
        });
        const parser = new NdjsonParser<{ id: number }>();
        const values = parser.values(new Response(body));

        await values.next();
        await values.return();

        expect(cancelled).toBe(true);
    });
});
