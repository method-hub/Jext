import { describe, expect, it } from 'vitest';
import { http, type Streaming } from '@metapraxis/jext-http';

describe('http.sse should throw an HttpError that names the sse plugin', () => {
    it('when the sse plugin is not installed', () => {
        const client = http as unknown as Streaming;

        const open = (): unknown => client.sse('http://127.0.0.1:1/events');

        expect(open).toThrow('No plugin adds "sse": install it with http.extend({ use: [plugin] })');
    });
});
