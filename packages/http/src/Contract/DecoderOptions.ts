import type { Data } from '@Http/Contract/Data';

/**
 * @summary What `decoder()` needs to read a format of the application: its name, when to take a response and how to
 * read it.
 *
 * @template N - The name of the format, the argument of `.as()`.
 * @template D - The type of the decoded data.
 */
export interface DecoderOptions<N extends string, D> {
    /** The name of the plugin and of its format for `.as()`; one name is installed once on a client. */
    name: N;
    /** Whether this decoder takes the response, from its Content-Type (lower case) or anything else in it. */
    accepts: (data: Data) => boolean | Promise<boolean>;
    /** Reads the body of an accepted response into the data. */
    read: (response: Response) => D | Promise<D>;
    /** The place in the chain, lower first; 115 by default: after every built-in decoder, before text. */
    rank?: number;
}
