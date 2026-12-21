import { describe, expect, it } from 'vitest';
import NdjsonParser from '@Http/Parsers/NdjsonParser';

describe('NdjsonParser.values should join the parts of a line that arrive in different chunks', () => {
    it('when chunks split a line, a CRLF line end and a two-byte character', async () => {
        const bytes = new TextEncoder().encode('{"name":"Ёж"}\r\n{"id":2}\n');
        const parts = [bytes.slice(0, 5), bytes.slice(5, 11), bytes.slice(11, 15), bytes.slice(15)];
        const body = new ReadableStream<Uint8Array>({
            pull(controller) {
                const part = parts.shift();

                if (part) {
                    controller.enqueue(part);
                } else {
                    controller.close();
                }
            },
        });
        const values: unknown[] = [];

        for await (const value of new NdjsonParser<unknown>().values(new Response(body))) {
            values.push(value);
        }

        expect(values).toEqual([{ name: 'Ёж' }, { id: 2 }]);
    });
});
