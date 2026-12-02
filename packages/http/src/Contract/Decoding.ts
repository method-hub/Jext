import type { Feature } from '@Http/Contract/Feature';
import type { Format } from '@Http/Contract/Format';
import type { StandardSchema } from '@Http/Contract/StandardSchema';

/**
 * @summary How `send()` turns a successful response into data.
 *
 * @template F - The features of the client: the formats it decodes.
 */
export interface Decoding<F extends Feature = Feature> {
    /** Decode with this format instead of detecting it from Content-Type. */
    format?: Extract<F, Format>;
    /** Validate the decoded data with this schema; a mismatch becomes a `ValidationError`. */
    schema?: StandardSchema;
}
