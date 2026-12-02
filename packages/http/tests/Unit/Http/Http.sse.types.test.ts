import { describe, expect, it } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import { sse } from '@metapraxis/jext-http/sse';
import TextParser from '@Http/Parsers/TextParser';
import type { StreamRequest } from '@Http/Contract/StreamRequest';

describe('Http.sse should give a stream without the methods of a request', () => {
    it('when a stream is built', () => {
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }])).extend({ use: [sse] });

        const events: StreamRequest<{ n: number }> = http.sse('/events').json<{ n: number }>();

        // @ts-expect-error: a stream has no .as()
        expect(typeof events.as).toBe('undefined');
        // @ts-expect-error: a stream has no .schema()
        expect(typeof events.schema).toBe('undefined');
        // @ts-expect-error: a stream has no .retry(), it has .reconnect()
        expect(typeof events.retry).toBe('undefined');
        // @ts-expect-error: a stream has no .timeout()
        expect(typeof events.timeout).toBe('undefined');
        // @ts-expect-error: a stream has no progress
        expect(typeof events.onDownloadProgress).toBe('undefined');
        expect(typeof events.reconnect).toBe('function');
    });
});
