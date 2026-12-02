import { describe, expect, it } from 'vitest';
import type { http } from '@metapraxis/jext-http';
import type { all } from '@metapraxis/jext-http/all';
import type collection from '@metapraxis/jext-collection';
// The built file, as unpkg serves it: run npm run packages:build first (tests:browser does)
import source from '../../../packages/jext/dist/index.umd.js?raw';

describe('Jext.umd should give the global Jext with both packages and every http plugin from one script tag', () => {
    it('when only packages/jext/dist/index.umd.js is loaded and an XML answer is fetched with Jext.all', async () => {
        const script = document.createElement('script');
        script.textContent = source;
        document.head.append(script);
        const { Jext: jext } = globalThis as unknown as {
            Jext: { http: typeof http; all: typeof all; collection: typeof collection };
        };
        const request = jext.http
            .extend({ use: jext.all })
            .get('/__test/echo?type=application/xml&body=<a><b>1</b></a>');

        const { data } = await request;

        expect(data).toEqual({ a: { b: 1 } });
        expect(jext.collection([3, 1]).value).toEqual([3, 1]);
    });
});
