/**
 * @summary The headers a request or a client takes: anything `new Headers()` accepts, or an object whose `undefined`
 * values remove a header.
 *
 * @description `{ Authorization: undefined }` removes `Authorization` from the request, including the one the client
 * sets for every request.
 */
export type HeadersInput = HeadersInit | Record<string, string | undefined>;
