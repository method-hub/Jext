import type { Extension } from '@Http/Contract/Extension';
import type { Plugin } from '@Http/Contract/Plugin';
import CsvParser from '@Http/Parsers/CsvParser';

const extension: Extension = { name: 'csv', parsers: [{ decoder: new CsvParser(), rank: 90, formats: ['csv'] }] };

/**
 * @summary Decodes CSV (`text/csv`) into rows of cells and adds `.as('csv')`.
 *
 * @description Without it a CSV body is a string, like any `text/*`.
 *
 * @example
 * import { csv } from '@metapraxis/jext-http/csv';
 *
 * const { data: rows } = await http.extend({ use: [csv] }).get('/report.csv'); // string[][]
 */
export const csv: Plugin<'csv'> = extension;
