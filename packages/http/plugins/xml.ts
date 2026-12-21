import type { Extension } from '@Http/Contract/Extension';
import type { Plugin } from '@Http/Contract/Plugin';
import XmlParser from '@Http/Parsers/XmlParser';

const extension: Extension = { name: 'xml', parsers: [{ decoder: new XmlParser(), rank: 20, formats: ['xml'] }] };

/**
 * @summary Decodes XML (`application/xml`, `text/xml`, `+xml`) into an object with `fast-xml-parser` and adds
 * `.as('xml')`.
 *
 * @description `fast-xml-parser` is an optional peer dependency: install it next to the package
 * (`npm i fast-xml-parser`). Without the plugin an XML body is a string.
 *
 * @example
 * import { xml } from '@metapraxis/jext-http/xml';
 *
 * const { data: feed } = await http.extend({ use: [xml] }).get<Rss>('/feed.xml');
 */
export const xml: Plugin<'xml'> = extension;
