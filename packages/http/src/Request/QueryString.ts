import type { Query, QueryValue } from '@Http/Contract/Query';

/**
 * @summary Appends query parameters to a URL.
 */
export default class QueryString {
    /**
     * @summary Returns `url` with `query` appended after its own parameters and before its `#fragment`.
     *
     * @description Values are encoded, `null` and `undefined` are skipped, an array repeats the key.
     *
     * @param url - The URL, maybe with its own parameters and a fragment.
     * @param query - The parameters to add.
     * @returns The URL with the parameters.
     * @see tests/Unit/Request/QueryString
     */
    public static append(url: string, query: Query): string {
        const search = QueryString.encode(query);

        if (search === '') {
            return url;
        }

        const [base] = url.split('#', 1);
        const hash = url.slice(base.length);
        const separator = QueryString.separator(base);

        return `${base}${separator}${search}${hash}`;
    }

    /**
     * @summary Encodes the parameters, leaving out `null` and `undefined` and repeating the key for an array.
     *
     * @param query - The parameters.
     * @returns The encoded parameters without `?`, empty when there are none.
     */
    private static encode(query: Query): string {
        const params = new URLSearchParams();

        for (const [key, value] of Object.entries(query)) {
            const values: readonly QueryValue[] = Array.isArray(value) ? value : [value];

            values
                .filter((item): item is string | number | boolean => item !== null && typeof item !== 'undefined')
                .forEach((item) => params.append(key, String(item)));
        }

        return params.toString();
    }

    /**
     * @summary Picks what goes between the URL and the new parameters.
     *
     * @param base - The URL without its fragment.
     * @returns `?` when the URL has no query, otherwise `&`, or nothing when the query already ends with `?` or `&`.
     */
    private static separator(base: string): string {
        // Without a `?` a trailing `&` belongs to the path (`/items&`), so the query still starts with `?`
        if (!base.includes('?')) {
            return '?';
        }

        return /[?&]$/u.test(base) ? '' : '&';
    }
}
