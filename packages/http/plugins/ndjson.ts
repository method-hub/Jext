import type { Extension } from '@Http/Contract/Extension';
import type { Plugin } from '@Http/Contract/Plugin';
import Feed from '@Http/Delivery/Feed';
import NdjsonParser from '@Http/Parsers/NdjsonParser';
import NdjsonStream from '@Http/Request/NdjsonStream';

const extension: Extension = {
    name: 'ndjson',
    parsers: [{ decoder: new NdjsonParser(), rank: 80, formats: ['ndjson'] }],
    feed: (kernel, url, options) => new NdjsonStream(new Feed(kernel), url, options),
};

/**
 * @summary Reads newline-delimited JSON (`application/x-ndjson`): adds `http.ndjson()`, a stream of the values
 * read while the response arrives, and decodes a whole NDJSON response into an array, also with `.as('ndjson')`.
 *
 * @description Without it an NDJSON body is a string.
 *
 * @example
 * import { ndjson } from '@metapraxis/jext-http/ndjson';
 *
 * const api = http.extend({ use: [ndjson] });
 * for await (const log of api.ndjson<Log>('/api/logs')) table.add(log); // one value per line, as it arrives
 * const { data: logs } = await api.get<Log[]>('/api/logs'); // the whole response as an array
 */
export const ndjson: Plugin<'ndjson'> = extension;
