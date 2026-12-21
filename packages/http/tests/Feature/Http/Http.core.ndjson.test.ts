import { describe, expect, it } from 'vitest';
import { http, type Feeding } from '@metapraxis/jext-http';

describe('http.ndjson should throw an HttpError that names the ndjson plugin', () => {
    it('when the ndjson plugin is not installed', () => {
        const client = http as unknown as Feeding;

        const open = (): unknown => client.ndjson('http://127.0.0.1:1/logs');

        expect(open).toThrow('No plugin adds "ndjson": install it with http.extend({ use: [plugin] })');
    });
});
