import { describe, expect, it } from 'vitest';
import { all as httpAll } from '@metapraxis/jext-http/all';
import { binary as httpBinary } from '@metapraxis/jext-http/binary';
import { cache as httpCache } from '@metapraxis/jext-http/cache';
import { charset as httpCharset } from '@metapraxis/jext-http/charset';
import { decoder as httpDecoder } from '@metapraxis/jext-http/decoder';
import { csv as httpCsv } from '@metapraxis/jext-http/csv';
import { dedupe as httpDedupe } from '@metapraxis/jext-http/dedupe';
import { form as httpForm } from '@metapraxis/jext-http/form';
import { html as httpHtml } from '@metapraxis/jext-http/html';
import { ndjson as httpNdjson } from '@metapraxis/jext-http/ndjson';
import { schema as httpSchema } from '@metapraxis/jext-http/schema';
import { sameOrigin as httpSameOrigin } from '@metapraxis/jext-http/same-origin';
import { retry as httpRetry } from '@metapraxis/jext-http/retry';
import { hooks as httpHooks } from '@metapraxis/jext-http/hooks';
import { auth as httpAuth } from '@metapraxis/jext-http/auth';
import { queue as httpQueue } from '@metapraxis/jext-http/queue';
import { paginate as httpPaginate } from '@metapraxis/jext-http/paginate';
import { mock as httpMock } from '@metapraxis/jext-http/mock';
import { progress as httpProgress } from '@metapraxis/jext-http/progress';
import { sse as httpSse } from '@metapraxis/jext-http/sse';
import { xml as httpXml } from '@metapraxis/jext-http/xml';
import { all } from '../../../packages/jext/plugins/all';
import { binary } from '../../../packages/jext/plugins/binary';
import { cache } from '../../../packages/jext/plugins/cache';
import { csv } from '../../../packages/jext/plugins/csv';
import { charset } from '../../../packages/jext/plugins/charset';
import { decoder } from '../../../packages/jext/plugins/decoder';
import { dedupe } from '../../../packages/jext/plugins/dedupe';
import { form } from '../../../packages/jext/plugins/form';
import { html } from '../../../packages/jext/plugins/html';
import { ndjson } from '../../../packages/jext/plugins/ndjson';
import { progress } from '../../../packages/jext/plugins/progress';
import { schema } from '../../../packages/jext/plugins/schema';
import { sameOrigin } from '../../../packages/jext/plugins/same-origin';
import { retry } from '../../../packages/jext/plugins/retry';
import { hooks } from '../../../packages/jext/plugins/hooks';
import { auth } from '../../../packages/jext/plugins/auth';
import { queue } from '../../../packages/jext/plugins/queue';
import { paginate } from '../../../packages/jext/plugins/paginate';
import { mock } from '../../../packages/jext/plugins/mock';
import { sse } from '../../../packages/jext/plugins/sse';
import { xml } from '../../../packages/jext/plugins/xml';

describe('Jext.plugins should be the same objects as the plugins of http', () => {
    it.each([
        ['sse', sse, httpSse],
        ['progress', progress, httpProgress],
        ['dedupe', dedupe, httpDedupe],
        ['cache', cache, httpCache],
        ['schema', schema, httpSchema],
        ['same-origin', sameOrigin, httpSameOrigin],
        ['retry', retry, httpRetry],
        ['hooks', hooks, httpHooks],
        ['auth', auth, httpAuth],
        ['queue', queue, httpQueue],
        ['paginate', paginate, httpPaginate],
        ['mock', mock, httpMock],
        ['xml', xml, httpXml],
        ['csv', csv, httpCsv],
        ['ndjson', ndjson, httpNdjson],
        ['html', html, httpHtml],
        ['form', form, httpForm],
        ['binary', binary, httpBinary],
        ['charset', charset, httpCharset],
        ['decoder', decoder, httpDecoder],
        ['all', all, httpAll],
    ])('when @metapraxis/jext/%s is imported', (_name, plugin: unknown, original: unknown) => {
        const same = Object.is(plugin, original);

        expect(same).toBe(true);
    });
});
