import { describe, expect, it } from 'vitest';
import CustomParser from '@Http/Parsers/CustomParser';

describe('CustomParser.wrap should return what read() gives', () => {
    it.each<[string, (response: Response) => string | Promise<string>]>([
        ['read() returns a promise', (response) => response.text()],
        ['read() returns the data at once', () => 'name=Alice'],
    ])('when %s', async (_, read) => {
        const response = new Response('name=Alice');
        const parser = new CustomParser<string>({ name: 'properties', accepts: () => true, read });

        const data = await parser.wrap(response);

        expect(data).toBe('name=Alice');
    });
});
