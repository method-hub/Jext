import type { Extension } from '@Http/Contract/Extension';
import type { Plugin } from '@Http/Contract/Plugin';
import UrlEncodedParser from '@Http/Parsers/UrlEncodedParser';
import FormDataParser from '@Http/Parsers/FormDataParser';

const extension: Extension = {
    name: 'form',
    parsers: [
        { decoder: new UrlEncodedParser(), rank: 30, formats: ['urlencoded'] },
        { decoder: new FormDataParser(), rank: 40, formats: ['formData'] },
    ],
};

/**
 * @summary Decodes form bodies: `application/x-www-form-urlencoded` into `URLSearchParams`, `multipart/form-data`
 * into `FormData`; adds `.as('urlencoded')` and `.as('formData')`.
 *
 * @description Sending forms needs no plugin: the core encodes a `FormData` or `URLSearchParams` body. Without the
 * plugin a url-encoded response is a string.
 *
 * @example
 * import { form } from '@metapraxis/jext-http/form';
 *
 * const { data: fields } = await http.extend({ use: [form] }).get<URLSearchParams>('/token');
 */
export const form: Plugin<'urlencoded' | 'formData'> = extension;
