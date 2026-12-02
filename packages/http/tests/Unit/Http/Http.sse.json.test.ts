import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import { sse } from '@metapraxis/jext-http/sse';
import TextParser from '@Http/Parsers/TextParser';
import type { ServerEvent } from '@Http/Contract/ServerEvent';

describe('Http.sse should parse data of every event as JSON', () => {
    beforeEach(() => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            new Response('data: {"text":"Hel"}\n\ndata: {"text":"lo"}\n\n', {
                headers: { 'Content-Type': 'text/event-stream' },
            })
        );
    });

    it('when json is called', async () => {
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }])).extend({ use: [sse] });
        const received: Array<ServerEvent<{ text: string }>> = [];
        const events = http.sse('https://api.example.com/chat').json<{ text: string }>();

        for await (const event of events) {
            received.push(event);
        }

        expect(received.map(({ data }) => data.text)).toEqual(['Hel', 'lo']);
    });

    afterEach(() => vi.restoreAllMocks());
});
