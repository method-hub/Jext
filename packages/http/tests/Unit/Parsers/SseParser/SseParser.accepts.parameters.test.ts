import { describe, expect, it } from 'vitest';
import SseParser from '@Http/Parsers/SseParser';

describe('SseParser.accepts should accept the Content-Type', () => {
    it.each(['text/event-stream', 'text/event-stream; charset=utf-8', 'text/event-stream ;charset=utf-8'])(
        'when it is text/event-stream with or without parameters: %s',
        (contentType) => {
            const accepted = SseParser.accepts(contentType);

            expect(accepted).toBe(true);
        }
    );
});
