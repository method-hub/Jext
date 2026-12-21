import { describe, expect, it } from 'vitest';
import SseParser from '@Http/Parsers/SseParser';

describe('SseParser.parse should reject the response', () => {
    it.each(['text/event-streaming', 'text/event-stream-v2; charset=utf-8'])(
        'when Content-Type only starts with text/event-stream: %s',
        (contentType) => {
            const response = new Response('');
            const parser = new SseParser();

            const accepted = parser.parse({ response, contentType, disposition: '' });

            expect(accepted).toBe(false);
        }
    );
});
