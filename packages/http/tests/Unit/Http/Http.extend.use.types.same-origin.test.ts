import { describe, it } from 'vitest';
import { http } from '@metapraxis/jext-http';
import { sameOrigin } from '@metapraxis/jext-http/same-origin';

describe('Http.extend should take sameOrigin only with the same-origin plugin', () => {
    it('when the plugin is installed and the core has none', () => {
        const core = http;

        http.extend({ use: [sameOrigin], baseUrl: 'https://api.example.com', sameOrigin: true });

        // @ts-expect-error: the core has no sameOrigin option
        core.extend({ baseUrl: 'https://api.example.com', sameOrigin: true });
    });
});
