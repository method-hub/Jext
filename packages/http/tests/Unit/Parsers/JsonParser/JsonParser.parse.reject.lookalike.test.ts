import { describe, expect, it } from 'vitest';
import JsonParser from '@Http/Parsers/JsonParser';

describe('JsonParser.parse should reject the response', () => {
    it.each([
        'application/jsonlines',
        'application/jsonl',
        'application/jsonl; charset=utf-8',
        'application/json-seq',
        'application/vnd.example+json-seq',
    ])('when Content-Type only looks like JSON: %s', async (contentType) => {
        const response = new Response('1\n2\n');
        const parser = new JsonParser<unknown>();

        const accepted = await parser.parse({ response, contentType, disposition: '' });

        expect(accepted).toBe(false);
    });
});
