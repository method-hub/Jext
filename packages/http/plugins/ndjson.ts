import type { Extension } from '@Http/Contract/Extension';
import type { Plugin } from '@Http/Contract/Plugin';
import NdjsonParser from '@Http/Parsers/NdjsonParser';

const extension: Extension = {
    name: 'ndjson',
    parsers: [{ decoder: new NdjsonParser(), rank: 80, formats: ['ndjson'] }],
};

/**
 * @summary Decodes newline-delimited JSON (`application/x-ndjson`) into an array and adds `.as('ndjson')`.
 *
 * @description Without it an NDJSON body is a string.
 *
 * @example
 * import { ndjson } from '@metapraxis/jext-http/ndjson';
 *
 * const { data: logs } = await http.extend({ use: [ndjson] }).get<Log[]>('/logs'); // one value per line
 */
export const ndjson: Plugin<'ndjson'> = extension;
