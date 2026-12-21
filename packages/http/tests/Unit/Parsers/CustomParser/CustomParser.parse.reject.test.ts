import { describe, expect, it } from 'vitest';
import CustomParser from '@Http/Parsers/CustomParser';

describe('CustomParser.parse should not accept the response', () => {
    it('when accepts() answers false', async () => {
        const contentType = 'text/plain';
        const response = new Response('name=Alice', { headers: { 'Content-Type': contentType } });
        const parser = new CustomParser<string>({
            name: 'properties',
            accepts: (data) => data.contentType === 'text/x-java-properties',
            read: (body) => body.text(),
        });

        const accepted = await parser.parse({ response, contentType, disposition: '' });

        expect(accepted).toBe(false);
    });
});
