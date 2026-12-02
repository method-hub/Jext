import { describe, expect, it } from 'vitest';
import CustomParser from '@Http/Parsers/CustomParser';

describe('CustomParser.wrap should reject with an HttpError that names the decoder and keeps the cause', () => {
    it.each<[string, () => Promise<string>]>([
        ['read() rejects', () => Promise.reject(new Error('broken line'))],
        [
            'read() throws',
            () => {
                throw new Error('broken line');
            },
        ],
    ])('when %s', async (_, read) => {
        const response = new Response('name', { status: 201 });
        const parser = new CustomParser<string>({ name: 'properties', accepts: () => true, read });

        const data = parser.wrap(response);

        await expect(data).rejects.toMatchObject({
            name: 'HttpError',
            message: 'The properties decoder could not decode the response body',
            status: 201,
            response,
            cause: { message: 'broken line' },
        });
    });
});
