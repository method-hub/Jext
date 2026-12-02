import type { Extension } from '@Http/Contract/Extension';
import type { Plugin } from '@Http/Contract/Plugin';
import Subscription from '@Http/Delivery/Subscription';
import EventStream from '@Http/Request/EventStream';
import SseParser from '@Http/Parsers/SseParser';

const extension: Extension = {
    name: 'sse',
    parsers: [{ decoder: new SseParser(), rank: 100, formats: ['sse'] }],
    open: (kernel, url, options) => new EventStream(new Subscription(kernel), url, options),
};

/**
 * @summary Reads Server-Sent Events: adds `http.sse()`, which reconnects and parses JSON, and `.as('sse')`.
 *
 * @example
 * import { sse } from '@metapraxis/jext-http/sse';
 *
 * const live = http.extend({ use: [sse] });
 * for await (const { data } of live.sse('/api/news').reconnect()) feed.prepend(data);
 */
export const sse: Plugin<'sse'> = extension;
