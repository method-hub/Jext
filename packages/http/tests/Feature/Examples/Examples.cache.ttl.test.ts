// @vitest-environment jsdom-with-fetch

import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import { createLessonServer } from '../../../examples/server';
import { useApi } from '../../../examples/api';
import jext from '../../../examples/64.cache.ttl/jext';
import viaFetch from '../../../examples/64.cache.ttl/fetch';
import viaXhr from '../../../examples/64.cache.ttl/xhr';
import viaAxios from '../../../examples/64.cache.ttl/axios';
import viaKy from '../../../examples/64.cache.ttl/ky';
import viaOfetch from '../../../examples/64.cache.ttl/ofetch';

describe('Examples.cache.ttl should answer the second request from memory', () => {
    let server: Server;

    beforeAll(async () => {
        server = createLessonServer(join(__dirname, '../../../examples/__fixtures__'));
        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        useApi(`http://127.0.0.1:${(server.address() as AddressInfo).port}`);
    });

    it.each([
        ['jext', jext],
        ['fetch', viaFetch],
        ['XMLHttpRequest', viaXhr],
        ['axios', viaAxios],
        ['ky', viaKy],
        ['ofetch', viaOfetch],
    ])('when the lesson uses %s', async (_tool, run) => {
        const expected = [1, 1];

        const actual = await run();

        expect(actual).toEqual(expected);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
