import { describe, expect, it } from 'vitest';
import SseParser from '@Http/Parsers/SseParser';
import type { EventCursor } from '@Http/Contract/EventCursor';
import type { ServerEvent } from '@Http/Contract/ServerEvent';

describe('SseParser.events should clear the last event id', () => {
    it('when a block has an empty id: line', async () => {
        const cursor: EventCursor = { id: '7', retry: null };
        const response = new Response('id\n\n');
        const received: ServerEvent[] = [];
        const events = new SseParser().events(response.body, cursor);

        for await (const event of events) {
            received.push(event);
        }

        expect(received).toEqual([]);
        expect(cursor).toEqual({ id: '', retry: null });
    });
});
