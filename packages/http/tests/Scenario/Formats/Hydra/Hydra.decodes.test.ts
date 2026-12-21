/**
 * Scenario E1 · Hydra · invariant: decodes
 *
 * What happens: one client with every plugin and one format of the app (`.properties`) talks to a backend that
 * speaks everything: JSON and problem+json, text, CSV and TSV, XML and SOAP, NDJSON, multipart and urlencoded forms,
 * gzip, binary.
 *
 * What must hold: each response decodes by its Content-Type into the value the docs promise, from one client and
 * without `.as()`.
 *
 * Why: real backends mix formats; a client that needs a different setup per format is the pain this package removes.
 *
 * Covers: HTTP-FMT-01, HTTP-FMT-02, HTTP-FMT-06, HTTP-FMT-07, HTTP-FMT-08 · plugins: all, decoder
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { gzipSync } from 'node:zlib';
import { http } from '@metapraxis/jext-http';
import { all } from '@metapraxis/jext-http/all';
import { decoder } from '@metapraxis/jext-http/decoder';

describe('Hydra should decode every format from one client', () => {
    const multipart = '--b\r\nContent-Disposition: form-data; name="name"\r\n\r\nAlice\r\n--b--\r\n';
    const bodies: Record<string, [string, string | Buffer, Record<string, string>?]> = {
        json: ['application/json', '{"id":1}'],
        problem: ['application/problem+json', '{"title":"x"}'],
        text: ['text/plain; charset=utf-8', 'hello'],
        csv: ['text/csv', 'id,name\n1,Alice'],
        tsv: ['text/tab-separated-values', 'id\tname\n1\tAlice'],
        xml: ['application/xml', '<user><name>Alice</name></user>'],
        soap: ['application/soap+xml', '<Envelope><Body><ok>yes</ok></Body></Envelope>'],
        ndjson: ['application/x-ndjson', '{"id":1}\n{"id":2}\n'],
        multipart: ['multipart/form-data; boundary=b', multipart],
        urlencoded: ['application/x-www-form-urlencoded', 'name=Alice&age=30'],
        gzip: ['application/json', gzipSync('{"zipped":true}'), { 'Content-Encoding': 'gzip' }],
        binary: ['application/octet-stream', Buffer.from([1, 2, 3])],
        properties: ['text/x-java-properties', 'host=example.org\n# comment\nport=80'],
    };
    let server: Server;
    let url: string;

    beforeAll(async () => {
        server = createServer((request, response) => {
            const [type, body, headers] = bodies[request.url?.slice(1) ?? ''];

            response.writeHead(200, { 'Content-Type': type, ...headers }).end(body);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it.each([
        ['json', { id: 1 }],
        ['problem', { title: 'x' }],
        ['text', 'hello'],
        [
            'csv',
            [
                ['id', 'name'],
                ['1', 'Alice'],
            ],
        ],
        [
            'tsv',
            [
                ['id', 'name'],
                ['1', 'Alice'],
            ],
        ],
        ['xml', { user: { name: 'Alice' } }],
        ['soap', { Envelope: { Body: { ok: 'yes' } } }],
        ['ndjson', [{ id: 1 }, { id: 2 }]],
        ['multipart', [['name', 'Alice']]],
        [
            'urlencoded',
            [
                ['name', 'Alice'],
                ['age', '30'],
            ],
        ],
        ['gzip', { zipped: true }],
        ['binary', [1, 2, 3]],
        ['properties', { host: 'example.org', port: '80' }],
    ])('when the response is %s', async (name, expected) => {
        const properties = decoder({
            name: 'properties',
            accepts: ({ contentType }) => contentType.startsWith('text/x-java-properties'),
            read: async (response): Promise<Record<string, string>> => {
                const lines = (await response.text())
                    .split('\n')
                    .filter((line) => line.includes('=') && !line.startsWith('#'));

                return Object.fromEntries(lines.map((line) => line.split('=') as [string, string]));
            },
        });
        const api = http.extend({ use: [...all, properties] });

        const { data, error } = await api.get<unknown>(`${url}/${name}`);

        const entries = data instanceof FormData || data instanceof URLSearchParams ? [...data.entries()] : null;
        const bytes = data instanceof ArrayBuffer ? [...new Uint8Array(data)] : null;
        const comparable = entries ?? bytes ?? data;

        expect(error).toBeNull();
        expect(comparable).toEqual(expected);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
