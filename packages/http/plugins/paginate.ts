import type { Extension } from '@Http/Contract/Extension';
import type { Plugin } from '@Http/Contract/Plugin';
import Pager from '@Http/Delivery/Pager';

const extension: Extension = { name: 'paginate', paginate: (page, options) => Pager.walk(page, options) };

/**
 * @summary Walks the pages of a request with `for await`; adds `.paginate()`.
 *
 * @description The next page is the `rel="next"` link of the `Link` header (GitHub, GitLab), or the URL that
 * `next(data, response)` returns for a cursor or a page number in the body. Each page is `{ data, error }`; the walk
 * ends after a page without a next one, after `max` pages or after the first error. Without the plugin,
 * `.paginate()` gives an `HttpError` that names it.
 *
 * @example
 * import { paginate } from '@metapraxis/jext-http/paginate';
 *
 * const api = http.extend({ use: [paginate] });
 * for await (const { data: users } of api.get<User[]>('/api/users').paginate({ max: 5 })) table.add(users ?? []);
 */
export const paginate: Plugin<'paginate'> = extension;
