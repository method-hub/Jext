import type { Result } from '@Http/Contract/Result';

/**
 * @summary Finds the URL of the next page from the data and the response of the current one.
 *
 * @template T - The type of the decoded body of a page.
 */
export type NextPage<T> = (data: T, response: Response) => string | URL | null | undefined;

/**
 * @summary How `.paginate()` walks the pages: how it finds the next one and how many it reads.
 *
 * @template T - The type of the decoded body of a page.
 */
export interface Pagination<T> {
    /** The URL of the next page; `null` ends the walk. Default: the `rel="next"` link of the `Link` header. */
    next?: NextPage<T>;
    /** The most pages to read. Default: no limit. */
    max?: number;
}

/**
 * @summary Opens a page of a request: the request itself without a URL, the same request at another URL with one.
 *
 * @template T - The type of the decoded body of a page.
 * @template E - The type of the decoded body of an error response.
 */
export type Page<T, E> = (url?: string) => PromiseLike<Result<T, E>>;
