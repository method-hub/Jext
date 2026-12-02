import type { Data } from '@Http/Contract/Data';
import type { Decoder } from '@Http/Contract/Decoder';
import type { Format } from '@Http/Contract/Format';

/**
 * @summary Decodes a response with the decoder of a format the caller chose, skipping Content-Type detection.
 *
 * @description Used by `.as(format)`. A response without a body still decodes to `null` through the empty
 * decoder, so `.as('json')` on a 204 does not fail. `Kit` builds it from the same decoder instances as the
 * chain.
 */
export default class Picker {
    private readonly empty: Decoder<unknown>;
    private readonly decoders: Readonly<Partial<Record<Format, Decoder<unknown>>>>;

    constructor(empty: Decoder<unknown>, decoders: Readonly<Partial<Record<Format, Decoder<unknown>>>>) {
        this.empty = empty;
        this.decoders = decoders;
    }

    /**
     * @summary Whether a decoder reads this format: the core reads `json` and `text`, plugins add the others.
     *
     * @param format - The format given to `.as()`.
     * @returns `true` when the format can be decoded.
     */
    public has(format: Format): boolean {
        return Boolean(this.decoders[format]);
    }

    /**
     * @summary Returns the body decoded as `format`, or `null` when the response has no body.
     *
     * @param response - The 2xx response.
     * @param format - The format given to `.as()`.
     * @returns The decoded body.
     * @see tests/Unit/Root/Picker
     */
    public async decode(response: Response, format: Format): Promise<unknown> {
        const data: Data = {
            response,
            contentType: (response.headers.get('content-type') || '').toLowerCase(),
            disposition: (response.headers.get('content-disposition') || '').toLowerCase(),
        };

        if (await this.empty.parse(data)) {
            return this.empty.wrap(response);
        }

        return (this.decoders[format] as Decoder<unknown>).wrap(response);
    }
}
