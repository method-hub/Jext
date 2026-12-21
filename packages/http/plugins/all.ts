import { auth } from './auth';
import { binary } from './binary';
import { cache } from './cache';
import { charset } from './charset';
import { csv } from './csv';
import { dedupe } from './dedupe';
import { form } from './form';
import { hooks } from './hooks';
import { html } from './html';
import { ndjson } from './ndjson';
import { paginate } from './paginate';
import { progress } from './progress';
import { queue } from './queue';
import { retry } from './retry';
import { schema } from './schema';
import { sameOrigin } from './same-origin';
import { sse } from './sse';
import { xml } from './xml';

/**
 * @summary Every plugin at once, for an app that does not count bytes: `http.extend({ use: all })`.
 *
 * @description The xml plugin needs `fast-xml-parser` installed next to the package. `mock()` and `decoder()` are
 * factories, so they are not in the list.
 *
 * @example
 * import { all } from '@metapraxis/jext-http/all';
 *
 * const api = http.extend({ use: all }); // every plugin method and option and every format of .as()
 */
export const all = [
    retry,
    hooks,
    auth,
    queue,
    paginate,
    sse,
    progress,
    dedupe,
    cache,
    schema,
    sameOrigin,
    xml,
    csv,
    ndjson,
    html,
    form,
    binary,
    charset,
] as const;
