import { binary } from './binary';
import { cache } from './cache';
import { csv } from './csv';
import { dedupe } from './dedupe';
import { form } from './form';
import { hooks } from './hooks';
import { html } from './html';
import { ndjson } from './ndjson';
import { progress } from './progress';
import { retry } from './retry';
import { schema } from './schema';
import { sameOrigin } from './same-origin';
import { sse } from './sse';
import { xml } from './xml';

/**
 * @summary Every plugin at once, for an app that does not count bytes: `http.extend({ use: all })`.
 *
 * @description The xml plugin needs `fast-xml-parser` installed next to the package.
 *
 * @example
 * import { all } from '@metapraxis/jext-http/all';
 *
 * const api = http.extend({ use: all }); // sse(), progress, dedupe, cache, schema(), sameOrigin and every format of .as()
 */
export const all = [
    retry,
    hooks,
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
] as const;
