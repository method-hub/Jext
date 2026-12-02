/**
 * @summary Options of `fetch` that jext passes on as they are: `credentials`, `cache`, `mode`, `redirect`,
 * `referrerPolicy`, `priority`, `integrity` and any other field of `RequestInit` (`dispatcher` on Node).
 *
 * @description The method, the body, the headers, the signal and `keepalive` have options of their own and are left
 * out.
 */
export type FetchInit = Omit<RequestInit, 'body' | 'headers' | 'method' | 'signal' | 'keepalive'>;
