import { describe, it } from 'vitest';
import { http } from '@metapraxis/jext-http';
import { queue } from '@metapraxis/jext-http/queue';

describe('Http.extend should take queue only with the queue plugin', () => {
    it('when the plugin is installed and the core has none', () => {
        const core = http;

        http.extend({ use: [queue], queue: { limit: 4, rate: { count: 10, per: 1000 } } });

        // @ts-expect-error: the core has no queue option
        core.extend({ queue: { limit: 4 } });
    });
});
