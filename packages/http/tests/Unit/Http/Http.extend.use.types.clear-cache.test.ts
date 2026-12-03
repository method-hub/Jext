import { describe, expectTypeOf, it } from 'vitest';
import { http } from '@metapraxis/jext-http';
import { cache } from '@metapraxis/jext-http/cache';

describe('Http.extend should add clearCache() to a client with the cache plugin', () => {
    it('when the cache plugin is installed and the core has none', () => {
        const core = http;

        const client = http.extend({ use: [cache], cache: { ttl: 60_000 } });

        expectTypeOf(client).toHaveProperty('clearCache');
        expectTypeOf(core).not.toHaveProperty('clearCache');
    });
});
