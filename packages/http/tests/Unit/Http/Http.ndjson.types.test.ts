import { describe, expect, it } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import { ndjson } from '@metapraxis/jext-http/ndjson';
import TextParser from '@Http/Parsers/TextParser';
import type { Http as Client } from '@Http/Contract/Client';
import type { NdjsonRequest } from '@Http/Contract/StreamRequest';

describe('Http.ndjson should exist only with the ndjson plugin and give a stream without reconnect and json', () => {
    it('when a client has the plugin and another does not', () => {
        const core = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }])) as unknown as Client;
        const api = core.extend({ use: [ndjson] });

        const lines: NdjsonRequest<{ id: number }> = api.ndjson<{ id: number }>('/logs').query({ level: 'error' });

        // @ts-expect-error: the core has no ndjson()
        expect(typeof core.ndjson).toBe('function');
        // @ts-expect-error: NDJSON has no id to resume from, so there is no .reconnect()
        expect(typeof lines.reconnect).toBe('undefined');
        // @ts-expect-error: every line is JSON already, so there is no .json()
        expect(typeof lines.json).toBe('undefined');
        // @ts-expect-error: a stream has no .as()
        expect(typeof lines.as).toBe('undefined');
        expect(typeof lines.signal).toBe('function');
    });
});
