import { describe, expect, it } from 'vitest';
import TextParser from '@Http/Parsers/TextParser';

describe('TextParser.parse should accept the formats that plugins decode', () => {
    it.each([
        'application/xml',
        'image/svg+xml',
        'application/x-ndjson',
        'application/jsonl',
        'application/x-www-form-urlencoded',
    ])('when Content-Type is %s and no plugin reads it', (contentType) => {
        const response = new Response('');
        const parser = new TextParser();

        const accepted = parser.parse({ response, contentType, disposition: '' });

        expect(accepted).toBe(true);
    });
});
