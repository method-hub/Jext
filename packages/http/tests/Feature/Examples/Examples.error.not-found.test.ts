// @vitest-environment jsdom-with-fetch

import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import { createLessonServer } from '../../../examples/server';
import { useApi } from '../../../examples/api';
import jext from '../../../examples/20.error.not-found/jext';
import viaFetch from '../../../examples/20.error.not-found/fetch';
import viaXhr from '../../../examples/20.error.not-found/xhr';
import viaAxios from '../../../examples/20.error.not-found/axios';
import viaKy from '../../../examples/20.error.not-found/ky';
import viaOfetch from '../../../examples/20.error.not-found/ofetch';

describe('Examples.error.not-found should give every tool the status and the message of the error body', () => {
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
        const expected = { status: 404, message: 'User 42 not found' };

        const actual = await run();

        expect(actual).toEqual(expected);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
