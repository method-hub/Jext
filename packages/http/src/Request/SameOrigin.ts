import HttpError from '@Http/Error/HttpError';

const ABSOLUTE = /^(?:[a-z][a-z\d+.-]*:|\/\/)/i;

/**
 * @summary Keeps the requests of a client on the origin of its `baseUrl` (the same-origin plugin).
 *
 * @description An absolute URL that leads to another origin fails before anything is sent, so the headers of the
 * client (`Authorization`) and its cookies never reach another server, even when the URL comes from user input. A
 * relative URL always goes to the base or to the page. A relative base, or no base, means the origin of the page;
 * outside a browser there is no page, so then every absolute URL is refused.
 */
export default class SameOrigin {
    /**
     * @summary Lets the URL go, or throws when it leads to another origin than `base`.
     *
     * @param base - The `baseUrl` of the client, `undefined` when it has none.
     * @param url - The URL to send, after `baseUrl` is applied.
     * @throws {HttpError} With status `0` when the URL leads to another origin.
     * @see tests/Unit/Request/SameOrigin
     */
    public static guard(base: string | undefined, url: string): void {
        if (SameOrigin.foreign(base, url)) {
            const message = `The URL ${url} leads to another origin than baseUrl, and sameOrigin is on: it was not sent`;

            throw new HttpError(message, { status: 0, response: null, data: null });
        }
    }

    /**
     * @summary Tells whether an absolute URL leads to another origin than the one of `base`.
     *
     * @param base - The `baseUrl` of the client, `undefined` when it has none.
     * @param url - The URL to send.
     * @returns `true` when the URL leads to another origin, or when there is no origin to compare it with.
     * @see tests/Unit/Request/SameOrigin
     */
    public static foreign(base: string | undefined, url: string): boolean {
        if (!ABSOLUTE.test(url)) {
            return false;
        }

        const page = (globalThis as { location?: Location }).location?.href;
        const home = SameOrigin.origin(base ?? '', page);

        return home === null || SameOrigin.origin(url, page ?? base) !== home;
    }

    /**
     * @summary The origin of a URL resolved against a base, `null` when it cannot be resolved.
     *
     * @param url - The URL.
     * @param base - What a relative URL is resolved against.
     * @returns The origin, `'null'` for a URL without one (`data:`).
     */
    private static origin(url: string, base: string | undefined): string | null {
        try {
            return new URL(url, base).origin;
        } catch {
            return null;
        }
    }
}
