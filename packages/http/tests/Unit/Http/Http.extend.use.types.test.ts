import { describe, expectTypeOf, it } from 'vitest';
import { http, type ServerEvent } from '@metapraxis/jext-http';
import { all } from '@metapraxis/jext-http/all';
import { csv } from '@metapraxis/jext-http/csv';
import { sse } from '@metapraxis/jext-http/sse';

describe('Http.extend should add the API of the installed plugins to the types', () => {
    it('when sse and csv are installed and the core has neither', () => {
        const core = http;

        const client = http.extend({ use: [sse, csv] });

        expectTypeOf(core).not.toHaveProperty('sse');
        expectTypeOf(client.sse('/events')).toExtend<AsyncIterable<ServerEvent>>();
        expectTypeOf(client.get<unknown>('/report').as('csv'))
            .resolves.toHaveProperty('data')
            .toEqualTypeOf<string[][] | null>();
        // @ts-expect-error: the core has no csv format
        core.get<unknown>('/report').as('csv');
        expectTypeOf(client.get<unknown>('/file')).not.toHaveProperty('onDownloadProgress');
    });

    it('when every plugin is installed with all', () => {
        const client = http.extend({ use: all });

        const request = client.get<unknown>('/file').dedupe().as('blob');

        expectTypeOf(request).toHaveProperty('onDownloadProgress');
        expectTypeOf(client).toHaveProperty('sse');
    });
});
