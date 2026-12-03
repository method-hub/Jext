import type { Decoder } from '@Http/Contract/Decoder';
import Hub from '@Http/Root/Hub';
import type { Chain } from '@Http/Contract/Chain';

/**
 * @summary Chain of Responsibility that hands an HTTP response to the first parser that accepts it.
 *
 * @description Checks each parser in insertion order. The first parser
 * that accepts the response handles it. Falls back to `arrayBuffer()` if none match, or `null` when that body is
 * empty.
 */
export default class Root<T> extends Hub<T> implements Chain<T> {
    /**
     * @summary Selects the appropriate parser and returns the processed response.
     *
     * @param response - The response to decode.
     * @param lastUntyped - The last decoder in this chain that can accept an undeclared type.
     * @returns The decoded body; an `ArrayBuffer` when no parser accepts the response, `null` when its body is empty.
     * @see tests/Unit/Root
     */
    public async decode(response: Response, lastUntyped?: Decoder<T>): Promise<T> {
        const contentType = (response.headers.get('content-type') || '').toLowerCase();
        const disposition = (response.headers.get('content-disposition') || '').toLowerCase();

        const data = { response, contentType, disposition };

        for (const parser of this.parsers.values()) {
            // A body with neither header goes to the last decoder that may take it, which reads it once
            if (!contentType && !disposition && parser === lastUntyped && parser.readUntyped) {
                return parser.readUntyped(response) as Promise<T>;
            }

            const accepted = parser.parse(data);

            // A decoder that answers at once is not awaited: each await is one more turn of the microtask queue
            if (accepted === true || (accepted !== false && (await accepted))) {
                return parser.wrap(response);
            }
        }

        // A body that turns out to be empty (chunked, without Content-Length) is no body: null, like EmptyParser
        const buffer = await response.arrayBuffer();

        return (buffer.byteLength === 0 ? null : buffer) as T;
    }
}
