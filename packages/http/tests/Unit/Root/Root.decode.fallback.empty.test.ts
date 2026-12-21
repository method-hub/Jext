import { describe, expect, it } from 'vitest';
import Root from '@Http/Root/Root';
import TextParser from '@Http/Parsers/TextParser';

describe('Root.decode should return null instead of an empty ArrayBuffer', () => {
    it('when no parser accepts the response and its body has no bytes', async () => {
        const root = new Root<string | ArrayBuffer | null>().add(new TextParser());
        const stream = new ReadableStream<Uint8Array>({ start: (controller) => controller.close() });
        const response = new Response(stream);

        const data = await root.decode(response);

        expect(data).toBeNull();
    });
});
