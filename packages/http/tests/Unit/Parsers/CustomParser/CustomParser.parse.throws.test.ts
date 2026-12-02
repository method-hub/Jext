import { describe, expect, it } from 'vitest';
import CustomParser from '@Http/Parsers/CustomParser';

describe('CustomParser.parse should reject with an HttpError that names the decoder', () => {
    it('when accepts() throws', async () => {
        const failure = new Error('cannot decide');
        const response = new Response('name=Alice', { status: 200 });
        const parser = new CustomParser<string>({
            name: 'properties',
            accepts: () => {
                throw failure;
            },
            read: (body) => body.text(),
        });

        const accepted = parser.parse({ response, contentType: '', disposition: '' });

        await expect(accepted).rejects.toMatchObject({
            name: 'HttpError',
            message: 'The properties decoder could not decode the response body',
            status: 200,
            cause: failure,
        });
    });
});
