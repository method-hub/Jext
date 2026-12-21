import type { CustomFormat } from '@Http/Contract/CustomFormat';
import type { DecoderOptions } from '@Http/Contract/DecoderOptions';
import type { Extension } from '@Http/Contract/Extension';
import type { Plugin } from '@Http/Contract/Plugin';
import CustomParser from '@Http/Parsers/CustomParser';

/** After every built-in decoder (`MediaParser` of the binary plugin is 110), before `TextParser` (120). */
const RANK = 115;

/**
 * @summary Makes a plugin that reads a format of the application: YAML, TOML, MessagePack, a vendor type.
 *
 * @description The decoder joins the chain of the client it is installed on, so a response whose `accepts()`
 * answers `true` comes back decoded by `read()`; `.as(name)` reads any response with it, and `.schema()` checks
 * what it returns. The data type of `.as(name)` is the return type of `read()`. A function that throws gives an
 * `HttpError` that names the decoder, with the error as `cause`. Built-in decoders with a lower rank (JSON is 10)
 * are asked first; give a lower `rank` to take a response from them.
 *
 * @template N - The name of the format.
 * @template D - The type of the decoded data.
 * @param options - The name, `accepts()`, `read()` and the rank.
 * @returns The plugin, for `http.extend({ use: [plugin] })`.
 *
 * @example
 * import { decoder } from '@metapraxis/jext-http/decoder';
 *
 * const yaml = decoder({
 *     name: 'yaml',
 *     accepts: ({ contentType }) => contentType.includes('yaml'),
 *     read: async (response): Promise<Config> => YAML.parse(await response.text()),
 * });
 * const { data: config } = await http.extend({ use: [yaml] }).get('/config').as('yaml'); // Config
 * @see tests/Feature/Http
 */
export function decoder<const N extends string, D>(options: DecoderOptions<N, D>): Plugin<CustomFormat<N, D>> {
    // A class of its own for each format: the chain keeps one decoder per class
    const Parser = class extends CustomParser<D> {};
    const extension: Extension = {
        name: options.name,
        parsers: [{ decoder: new Parser(options), rank: options.rank ?? RANK, formats: [options.name] }],
    };

    return extension;
}
