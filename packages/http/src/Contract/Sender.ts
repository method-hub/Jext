import type { Result } from '@Http/Contract/Result';
import type { SendOptions } from '@Http/Contract/SendOptions';
import type { Page, Pagination } from '@Http/Contract/Pagination';

/**
 * @summary Whatever sends a prepared request and returns its result: `Http` in production, a stub in tests.
 */
export interface Sender {
    /**
     * @summary Sends the request and returns its decoded result; never throws.
     *
     * @param url - The resource URL.
     * @param init - Method, headers, body and the other settings of the request.
     * @param options - A format, a schema, a timeout, retries and progress listeners.
     * @returns The decoded data or the error.
     */
    send<T, E = unknown>(url: string, init: RequestInit, options?: SendOptions): Promise<Result<T, E>>;

    /**
     * @summary Walks the pages of a request with the paginate plugin of the client.
     *
     * @template T - The type of the decoded body of a page.
     * @template E - The type of the decoded body of an error response.
     * @param page - Opens the first page without a URL, the next one with its URL.
     * @param options - How the next page is found and how many pages are read.
     * @returns The results of the pages.
     */
    paginate<T, E>(page: Page<T, E>, options: Pagination<T>): AsyncIterable<Result<T, E>>;
}
