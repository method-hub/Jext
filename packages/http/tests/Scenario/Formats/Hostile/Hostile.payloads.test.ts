/**
 * Scenario E2 · Hostile · invariant: payloads
 *
 * What happens: a backend and the proxies in front of it send what real ones send on a bad day: JSON cut in the
 * middle, an HTML error page labelled as JSON, JSON with a byte order mark, text in windows-1251, JSON nested 100 000
 * levels deep, XML that is not well-formed.
 *
 * What must hold: every request resolves; a body that is not what its Content-Type says gives an error with the
 * status of the response (never `data` with garbage), and a valid body in an unusual encoding gives the right value.
 *
 * Why: a client that crashes, hangs or hands broken data to the app on a bad payload turns a backend glitch into a
 * broken page.
 *
 * Covers: HTTP-RES-04, HTTP-FMT-04, HTTP-FMT-06, HTTP-FMT-11 · plugins: charset, xml · issue #97
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { charset } from '@metapraxis/jext-http/charset';
import { xml } from '@metapraxis/jext-http/xml';

describe('Hostile should turn every bad payload into an error or the right value', () => {
    const bodies: Record<string, [string, string | Buffer]> = {
        'cut-json': ['application/json', '{"id":1,"name":"Al'],
        'html-as-json': ['application/json', '<html><body>502 Bad Gateway</body></html>'],
        'bom-json': ['application/json', '\uFEFF{"id":1}'],
        'windows-1251': ['text/plain; charset=windows-1251', Buffer.from([0xcf, 0xf0, 0xe8, 0xe2, 0xe5, 0xf2])],
        'deep-json': ['application/json', `${'['.repeat(100_000)}${']'.repeat(100_000)}`],
        'broken-xml': ['application/xml', '<user><name>Alice</user>'],
    };
    let server: Server;
    let url: string;

    beforeAll(async () => {
        server = createServer((request, response) => {
            const [type, body] = bodies[request.url?.slice(1) ?? ''];

            response.writeHead(200, { 'Content-Type': type }).end(body);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it.each([
        ['cut-json', 'error'],
        ['html-as-json', 'error'],
        ['bom-json', { id: 1 }],
        ['windows-1251', 'Привет'],
        ['deep-json', 'resolved'],
        ['broken-xml', 'error'],
    ])('when the body is %s', async (name, expected) => {
        const api = http.extend({ use: [charset, xml] });

        const { data, error } = await api.get<unknown>(`${url}/${name}`);

        if (expected === 'error') {
            expect(data).toBeNull();
            expect(error?.status).toBe(200);
        } else if (expected === 'resolved') {
            expect(data === null ? error : data).toBeTruthy();
        } else {
            expect(error).toBeNull();
            expect(data).toEqual(expected);
        }
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
