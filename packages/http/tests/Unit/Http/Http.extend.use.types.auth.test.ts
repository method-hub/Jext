import { describe, it } from 'vitest';
import { http } from '@metapraxis/jext-http';
import { auth } from '@metapraxis/jext-http/auth';

describe('Http.extend should take auth only with the auth plugin', () => {
    it('when the plugin is installed and the core has none', () => {
        const core = http;

        http.extend({ use: [auth], auth: { token: () => 'abc', refresh: () => null, scheme: 'Bearer' } });

        // @ts-expect-error: the core has no auth option
        core.extend({ auth: { token: () => 'abc' } });
    });
});
