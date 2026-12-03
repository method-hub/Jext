import { describe, expect, it } from 'vitest';
import { http, type Grouping } from '@metapraxis/jext-http';

describe('http.all should throw an HttpError that names the queue plugin', () => {
    it('when the queue plugin is not installed, as JavaScript can call it', () => {
        const client = http as unknown as Grouping;

        const all = (): unknown => client.all([]);

        expect(all).toThrow('No plugin adds "queue": install it with http.extend({ use: [plugin] })');
    });
});
