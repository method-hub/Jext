/**
 * @summary Fields of `fetch` that a runtime or a framework adds to `RequestInit`; empty until an app declares them.
 *
 * @description The DOM types of TypeScript know only the standard fields. An app adds the fields of its runtime by
 * augmenting this interface, and `.init()` and the `init` option of the client accept them and hand them to `fetch`
 * as they are.
 *
 * @example
 * import type { Dispatcher } from 'undici';
 *
 * declare module '@metapraxis/jext-http' {
 *     interface ExtraRequestInit {
 *         dispatcher?: Dispatcher; // Node: a proxy or a pool of connections
 *         next?: { revalidate?: number | false; tags?: string[] }; // Next.js: the data cache
 *     }
 * }
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- an interface an app augments
export interface ExtraRequestInit {}

/**
 * @summary Options of `fetch` that jext passes on as they are: `credentials`, `cache`, `mode`, `redirect`,
 * `referrerPolicy`, `priority`, `integrity`, any other field of `RequestInit` and the fields of `ExtraRequestInit`.
 *
 * @description The method, the body, the headers, the signal and `keepalive` have options of their own and are left
 * out.
 */
export type FetchInit = Omit<RequestInit, 'body' | 'headers' | 'method' | 'signal' | 'keepalive'> & ExtraRequestInit;
