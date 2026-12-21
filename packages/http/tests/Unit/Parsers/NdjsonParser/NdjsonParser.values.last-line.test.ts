import { describe, expect, it } from 'vitest';
import NdjsonParser from '@Http/Parsers/NdjsonParser';

describe('NdjsonParser.values should give the last line and skip blank ones', () => {
    it('when the body ends without a line break and has blank lines', async () => {
        const values: unknown[] = [];
        const lines = new NdjsonParser<unknown>().values(new Response('{"id":1}\n\n  \n{"id":2}'));

        for await (const value of lines) {
            values.push(value);
        }

        expect(values).toEqual([{ id: 1 }, { id: 2 }]);
    });
});
