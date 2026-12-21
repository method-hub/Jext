// @vitest-environment jsdom-with-fetch

import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import { createLessonServer } from '../../../examples/server';
import { useApi } from '../../../examples/api';
import jext from '../../../examples/10.post.json/jext';
import viaFetch from '../../../examples/10.post.json/fetch';
import viaXhr from '../../../examples/10.post.json/xhr';
import viaAxios from '../../../examples/10.post.json/axios';
import viaKy from '../../../examples/10.post.json/ky';
import viaOfetch from '../../../examples/10.post.json/ofetch';

describe('Examples.post.json should give every tool the created user', () => {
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
        const expected = { id: 5, name: 'Eve Laurent', email: 'eve@example.com', role: 'editor' };

        const actual = await run();

        expect(actual).toEqual(expected);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
