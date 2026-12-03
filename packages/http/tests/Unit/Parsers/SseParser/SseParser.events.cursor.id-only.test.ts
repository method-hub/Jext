import { describe, expect, it } from 'vitest';
import SseParser from '@Http/Parsers/SseParser';
import type { EventCursor } from '@Http/Contract/EventCursor';
import type { ServerEvent } from '@Http/Contract/ServerEvent';

describe('SseParser.events should set the last event id from a block without data', () => {
    it('when the block has only an id: line', async () => {
        const cursor: EventCursor = { id: '', retry: null };
        const response = new Response('id: 5\n\n');
        const received: ServerEvent[] = [];
        const events = new SseParser().events(response.body, cursor);

        for await (const event of events) {
            received.push(event);
        }

        expect(received).toEqual([]);
        expect(cursor).toEqual({ id: '5', retry: null });
    });
});
