import { describe, expect, it } from 'vitest';
import CustomParser from '@Http/Parsers/CustomParser';
import type { Data } from '@Http/Contract/Data';

describe('CustomParser.parse should accept the response', () => {
    it.each<[string, (data: Data) => boolean | Promise<boolean>]>([
        ['accepts() answers true', (data) => data.contentType === 'text/x-java-properties'],
        ['accepts() resolves with true', (data) => Promise.resolve(data.contentType === 'text/x-java-properties')],
    ])('when %s', async (_, accepts) => {
        const contentType = 'text/x-java-properties';
        const response = new Response('name=Alice', { headers: { 'Content-Type': contentType } });
        const parser = new CustomParser<string>({ name: 'properties', accepts, read: (body) => body.text() });

        const accepted = await parser.parse({ response, contentType, disposition: '' });

        expect(accepted).toBe(true);
    });
});
