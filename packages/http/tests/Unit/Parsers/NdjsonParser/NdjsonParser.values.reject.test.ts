import { describe, expect, it } from 'vitest';
import NdjsonParser from '@Http/Parsers/NdjsonParser';

describe('NdjsonParser.values should throw an HttpError with the response and the SyntaxError', () => {
    it('when a line is not JSON', async () => {
        const response = new Response('{"id":1}\n{oops\n');
        const values: unknown[] = [];

        const loop = async (): Promise<void> => {
            for await (const value of new NdjsonParser<unknown>().values(response)) {
                values.push(value);
            }
        };

        await expect(loop()).rejects.toMatchObject({
            name: 'HttpError',
            message: 'The NDJSON line could not be decoded',
            status: 200,
            response,
            cause: { name: 'SyntaxError' },
        });
        expect(values).toEqual([{ id: 1 }]);
    });
});
