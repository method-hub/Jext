import type { Extension } from '@Http/Contract/Extension';
import type { Plugin } from '@Http/Contract/Plugin';

/** The `charset` parameter of a media type: `text/plain; charset="windows-1251"` gives `windows-1251`. */
const CHARSET = /;\s*charset\s*=\s*"?(?<name>[^";\s]+)"?/i;

/** The names of UTF-8, the charset the decoders of the core read. */
const UTF8 = new Set(['utf-8', 'utf8', 'unicode-1-1-utf-8']);

/** The formats of `.as()` that read the bytes themselves: they keep the body as the server sent it. */
const BYTES = new Set(['blob', 'arrayBuffer']);

/**
 * @summary Re-reads a text body in the charset its `Content-Type` declares and returns it as a UTF-8 response.
 *
 * @description A response stays as it is when it declares no charset or UTF-8, has no body, is an attachment (a
 * file keeps its bytes) or is read with `.as('blob')` or `.as('arrayBuffer')`. The new response has the status, the
 * headers with `charset=utf-8` and without `Content-Length`, and the text decoded by `TextDecoder`. A charset that
 * `TextDecoder` does not know throws a `RangeError`, which the client turns into an `HttpError`.
 *
 * @param response - The response.
 * @param format - The format of `.as()`, when the request names one.
 * @returns The response the decoders read.
 * @see tests/Feature/Http
 */
async function recode(response: Response, format?: string): Promise<Response> {
    const type = response.headers.get('content-type') ?? '';
    const charset = CHARSET.exec(type)?.groups?.name.toLowerCase();
    const attachment = /attachment/i.test(response.headers.get('content-disposition') ?? '');
    const kept = !charset || UTF8.has(charset) || !response.body || attachment || BYTES.has(format ?? '');

    if (kept) {
        return response;
    }

    const text = new TextDecoder(charset).decode(await response.arrayBuffer());
    const headers = new Headers(response.headers);

    headers.set('content-type', type.replace(CHARSET, '; charset=utf-8'));
    headers.delete('content-length');

    return new Response(text, { status: response.status, statusText: response.statusText, headers });
}

const extension: Extension = { name: 'charset', recode };

/**
 * @summary Decodes text in the charset the server declares (`windows-1251`, `koi8-r`, `shift_jis`, `iso-8859-1`…)
 * instead of UTF-8.
 *
 * @description The core reads every text body as UTF-8 (HTTP-FMT-11). With the plugin a body whose
 * `Content-Type` names another charset is decoded by `TextDecoder` first, so JSON, text, XML, CSV, HTML and the
 * formats of `decoder()` all get the right characters, in a 2xx response and in the `data` of an `HttpError`. The
 * streams of server events and NDJSON stay UTF-8: the SSE standard allows nothing else.
 *
 * @example
 * import { charset } from '@metapraxis/jext-http/charset';
 *
 * const { data } = await http.extend({ use: [charset] }).get<string>('/legacy.txt'); // 'Привет', not '����'
 * @see tests/Feature/Http
 */
export const charset: Plugin = extension;
