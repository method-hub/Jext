import { describe, expectTypeOf, it } from 'vitest';
import { http } from '@metapraxis/jext-http';
import { cache } from '@metapraxis/jext-http/cache';

describe('Http.extend should add .cache() to the requests of a client with the cache plugin', () => {
    it('when the cache plugin is installed and the core has none', () => {
        const core = http;

        const client = http.extend({ use: [cache], cache: { ttl: 60_000 } });

        expectTypeOf(client.get<unknown>('/users')).toHaveProperty('cache');
        expectTypeOf(client.post<unknown>('/users')).toHaveProperty('cache');
        expectTypeOf(core.get<unknown>('/users')).not.toHaveProperty('cache');
        // @ts-expect-error: the core has no cache option
        core.get<unknown>('/users', { cache: { ttl: 1 } });
    });
});
