import type { HeadersInput } from '@Http/Contract/HeadersInput';

/**
 * @summary Merges headers given in any form, where `undefined` removes a header.
 *
 * @description `Headers` cannot hold a removed header, so a request keeps its headers as a plain object with
 * lower-case names until it is sent: `undefined` there removes the header from the headers of the client too.
 */
export default class HeaderFields {
    /**
     * @summary Turns headers into a plain object with lower-case names, keeping `undefined` values.
     *
     * @param headers - The headers in any form, `undefined` for none.
     * @returns The object.
     * @see tests/Unit/Request/HeaderFields
     */
    public static record(headers: HeadersInput | undefined): Record<string, string | undefined> {
        const record: Record<string, string | undefined> = {};

        for (const [name, value] of HeaderFields.pairs(headers)) {
            record[name.toLowerCase()] = value;
        }

        return record;
    }

    /**
     * @summary Sets the headers on `target`; a header with the value `undefined` is removed from it.
     *
     * @param target - The headers to change.
     * @param headers - The headers to set or remove, `undefined` for none.
     * @returns `target`.
     * @see tests/Unit/Request/HeaderFields
     */
    public static apply(target: Headers, headers: HeadersInput | undefined): Headers {
        for (const [name, value] of HeaderFields.pairs(headers)) {
            if (typeof value === 'string') {
                target.set(name, value);
            } else {
                target.delete(name);
            }
        }

        return target;
    }

    /**
     * @summary Lists the headers as pairs of name and value; `Headers` and arrays go through `new Headers()`, which
     * joins the values of a name given twice.
     *
     * @param headers - The headers in any form.
     * @returns The pairs.
     */
    private static pairs(headers: HeadersInput | undefined): Iterable<[string, string | undefined]> {
        const plain = headers && !(headers instanceof Headers) && !Array.isArray(headers);

        return plain ? Object.entries(headers) : new Headers(headers);
    }
}
