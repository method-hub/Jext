import { describe, expect, it } from 'vitest';
import NdjsonParser from '@Http/Parsers/NdjsonParser';

describe('NdjsonParser.values should give no values', () => {
    it('when the response has no body', async () => {
        const values: unknown[] = [];
        const lines = new NdjsonParser<unknown>().values(new Response(null, { status: 204 }));

        for await (const value of lines) {
            values.push(value);
        }

        expect(values).toEqual([]);
    });
});
