import type { Extension } from '@Http/Contract/Extension';
import type { Plugin } from '@Http/Contract/Plugin';
import DomParser from '@Http/Parsers/DomParser';

const extension: Extension = { name: 'html', parsers: [{ decoder: new DomParser(), rank: 50, formats: ['html'] }] };

/**
 * @summary Decodes HTML (`text/html`) into a `Document` with `DOMParser` and adds `.as('html')`.
 *
 * @description Needs `DOMParser`: a browser, or jsdom in Node. Without the plugin an HTML body is a string.
 *
 * @example
 * import { html } from '@metapraxis/jext-http/html';
 *
 * const { data: page } = await http.extend({ use: [html] }).get<Document>('/about');
 */
export const html: Plugin<'html'> = extension;
