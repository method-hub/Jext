/**
 * Scenario E3 · SchemaDrift · invariant: issues
 *
 * What happens: a backend is being migrated. Of 100 user records, every tenth one already has the new shape: `id` is a
 * string and `email` is gone. The app loads each record with `.schema(User)` (a Standard Schema written by hand
 * here, as any library would provide it).
 *
 * What must hold: the 90 valid records come as data; each of the 10 drifted ones gives a `ValidationError` whose
 * issues name the paths `id` and `email`, and never reaches the app as data.
 *
 * Why: a drifted record that slips through as data crashes the page far from the request, where nobody can see why.
 *
 * Covers: HTTP-SCH-01, HTTP-SCH-03, HTTP-SCH-04 · plugins: schema
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http, ValidationError } from '@metapraxis/jext-http';
import { schema } from '@metapraxis/jext-http/schema';
import type { StandardSchema } from '@Http/Contract/StandardSchema';

interface User {
    id: number;
    email: string;
}

describe('SchemaDrift should stop every drifted record with its issues', () => {
    let server: Server;
    let url: string;

    beforeAll(async () => {
        server = createServer((request, response) => {
            const id = Number(request.url?.split('/').pop());
            const record = id % 10 === 0 ? { id: String(id) } : { id, email: `user${id}@example.org` };

            response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(record));
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when every tenth record has a new shape', async () => {
        const User: StandardSchema<unknown, User> = {
            '~standard': {
                version: 1,
                vendor: 'scenario',
                validate: (value: unknown) => {
                    const record = value as Record<string, unknown>;
                    const issues = [
                        ...(typeof record.id === 'number' ? [] : [{ message: 'id must be a number', path: ['id'] }]),
                        ...(typeof record.email === 'string'
                            ? []
                            : [{ message: 'email is required', path: ['email'] }]),
                    ];

                    return issues.length ? { issues } : { value: record as unknown as User };
                },
            },
        };
        const api = http.extend({ use: [schema] });
        const requests = Array.from({ length: 100 }, (_, id) => api.get(`${url}/users/${id}`).schema(User));

        const results = await Promise.all(requests);

        const valid = results.filter(({ error }) => !error);
        const drifted = results.filter(({ error }) => error);
        const paths = drifted.map(({ error }) =>
            (error as ValidationError).issues.map(({ path }) => JSON.stringify(path)).join(',')
        );

        expect(valid).toHaveLength(90);
        expect(drifted.every(({ data, error }) => data === null && error instanceof ValidationError)).toBe(true);
        expect(new Set(paths)).toEqual(new Set(['["id"],["email"]']));
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
