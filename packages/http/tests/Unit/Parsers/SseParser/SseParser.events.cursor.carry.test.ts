import { describe, expect, it } from 'vitest';
import SseParser from '@Http/Parsers/SseParser';
import type { EventCursor } from '@Http/Contract/EventCursor';
import type { ServerEvent } from '@Http/Contract/ServerEvent';

describe('SseParser.events should give an event the last event id of the earlier connection', () => {
    it('when the new connection sends an event without an id', async () => {
        const cursor: EventCursor = { id: '7', retry: 3000 };
        const response = new Response('data: b\n\n');
        const received: ServerEvent[] = [];
        const events = new SseParser().events(response.body, cursor);

        for await (const event of events) {
            received.push(event);
        }

        expect(received).toEqual([{ event: 'message', data: 'b', id: '7', retry: 3000 }]);
    });
});
