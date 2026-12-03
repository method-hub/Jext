/**
 * @summary The token of a request: a string, or nothing when the user has none.
 */
export type Token = string | null | undefined;

/**
 * @summary How the auth plugin signs the requests of a client and renews the token on a 401.
 *
 * @description `token()` is asked before every request, so a token renewed elsewhere is used at once. On a `401`
 * response `refresh()` renews it, once for every request that got the `401` at the same time, and the request is
 * sent again with the new token.
 */
export interface Auth {
    /** Returns the current token; `null` or `undefined` sends the request without `Authorization`. */
    token: () => Token | Promise<Token>;
    /** Renews the token after a `401`; without it a `401` is returned as it is. */
    refresh?: () => unknown;
    /** The scheme before the token in `Authorization`. Default: `'Bearer'`. */
    scheme?: string;
}
