import type { Data } from '@Http/Contract/Data';
import type { Decoder } from '@Http/Contract/Decoder';
import type { DecoderOptions } from '@Http/Contract/DecoderOptions';
import HttpError from '@Http/Error/HttpError';

/**
 * @summary The decoder that `decoder()` builds from the functions of an application.
 *
 * @description Runs `accepts()` and `read()` of the application, and turns what they throw into an `HttpError`
 * that names the decoder, so a failure shows whose code failed. `decoder()` makes a subclass of it for each call:
 * the chain keeps one decoder per class, and two formats of an application must not replace each other.
 *
 * @template D - The type of the decoded data.
 */
export default class CustomParser<D> implements Decoder<D> {
    private readonly options: DecoderOptions<string, D>;

    constructor(options: DecoderOptions<string, D>) {
        this.options = options;
    }

    /**
     * @summary Asks `accepts()` of the application whether this decoder takes the response.
     *
     * @param data - The response with its Content-Type and Content-Disposition already read.
     * @returns `true` when this decoder handles the response.
     * @throws {HttpError} When `accepts()` throws or rejects.
     * @see tests/Unit/Parsers/CustomParser
     */
    public async parse(data: Data): Promise<boolean> {
        try {
            return await this.options.accepts(data);
        } catch (cause: unknown) {
            throw this.failure(data.response, cause);
        }
    }

    /**
     * @summary Reads the body with `read()` of the application.
     *
     * @param response - The accepted response.
     * @returns The decoded data.
     * @throws {HttpError} When `read()` throws or rejects.
     * @see tests/Unit/Parsers/CustomParser
     */
    public async wrap(response: Response): Promise<D> {
        try {
            return await this.options.read(response);
        } catch (cause: unknown) {
            throw this.failure(response, cause);
        }
    }

    /**
     * @summary The error of a decoder of the application that failed, with its name in the message.
     *
     * @param response - The response being decoded.
     * @param cause - What the function of the application threw.
     * @returns The error.
     */
    private failure(response: Response, cause: unknown): HttpError {
        const message = `The ${this.options.name} decoder could not decode the response body`;

        return new HttpError(message, { status: response.status, response, data: null, cause });
    }
}
