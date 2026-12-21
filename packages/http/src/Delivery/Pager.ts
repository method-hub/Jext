import type { Page, Pagination } from '@Http/Contract/Pagination';
import type { Result } from '@Http/Contract/Result';

/**
 * @summary Walks the pages of a request: the paginate plugin.
 *
 * @description Sends the first page, gives its result, finds the URL of the next page and sends it, until a page has
 * no next one, its next one was already read (the links form a loop), `max` pages were given or a page failed. The next page is the `rel="next"` link of the `Link` header,
 * or what `next(data, response)` returns, resolved against the URL of the page (a response without a URL leaves it
 * as it is, for the `baseUrl` of the client).
 */
export default class Pager {
    /**
     * @summary Gives the results of the pages one at a time; the error of a failed page is the last one given.
     *
     * @template T - The type of the decoded body of a page.
     * @template E - The type of the decoded body of an error response.
     * @param page - Opens the first page without a URL, the next one with its URL.
     * @param options - How the next page is found and how many pages are read.
     * @returns The results of the pages.
     * @see tests/Unit/Delivery/Pager
     */
    public static async *walk<T, E>(
        page: Page<T, E>,
        { next, max = Infinity }: Pagination<T>
    ): AsyncIterable<Result<T, E>> {
        let request = page();
        // The URLs already read: a next link to one of them is a loop, and the walk ends there
        const seen = new Set<string>();

        for (let count = 1; ; count++) {
            const result = await request;

            yield result;

            if (result.error || count >= max) {
                return;
            }

            const { data, response } = result;
            const target = next ? next(data, response) : Pager.link(response.headers.get('Link'));

            const address = target ? Pager.resolve(target, response) : null;

            seen.add(response.url);

            if (!address || seen.has(address)) {
                return;
            }

            seen.add(address);
            request = page(address);
        }
    }

    /**
     * @summary The URL of the next page, resolved against the URL of the page that links to it.
     *
     * @param target - The link or the URL `next()` gave.
     * @param response - The response of the page.
     * @returns The absolute URL, or the link as it is when the response has no URL.
     */
    private static resolve(target: string | URL, response: Response): string {
        // A response built in memory has no URL: a relative link then goes through the baseUrl of the client
        return response.url ? new URL(target, response.url).href : String(target);
    }

    /**
     * @summary The `rel="next"` URL of a `Link` header: `<https://api.example.com/users?page=2>; rel="next"`.
     *
     * @param header - The header, `null` when the response has none.
     * @returns The URL, `null` when there is no next page.
     */
    private static link(header: string | null): string | null {
        // `rel` may list several relations: rel="next last"
        const part = header?.split(',').find((link) => /;\s*rel\s*=\s*"?(?:[^";]*\s)?next[\s";]/i.test(`${link};`));

        return part ? part.slice(part.indexOf('<') + 1, part.indexOf('>')) : null;
    }
}
