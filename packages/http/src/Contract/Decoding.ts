import type { Feature, Installed } from '@Http/Contract/Feature';
import type { FormatName } from '@Http/Contract/Format';
import type { StandardSchema } from '@Http/Contract/StandardSchema';

/**
 * @summary How `send()` turns a response into data.
 *
 * @template F - The features of the client: the formats it decodes and whether it validates.
 */
export interface Decoding<F extends Feature = Feature> {
    /** Decode a 2xx body with this format instead of detecting it from Content-Type. */
    format?: FormatName<F>;
    /** Decode an error body with this format instead of detecting it from Content-Type; wins over the client's. */
    errorAs?: FormatName<F>;
    /** Validate the decoded data with this schema; a mismatch becomes a `ValidationError`. */
    schema?: Installed<'schema', F, StandardSchema>;
}
