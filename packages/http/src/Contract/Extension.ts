import type { Decoder } from '@Http/Contract/Decoder';
import type { Fetch } from '@Http/Contract/Fetch';
import type { Kernel } from '@Http/Contract/Kernel';
import type { ProgressOptions } from '@Http/Contract/Progress';
import type { Sharing } from '@Http/Contract/Sharing';
import type { NdjsonOptions, StreamOptions } from '@Http/Contract/StreamOptions';
import type { NdjsonRequest, StreamRequest } from '@Http/Contract/StreamRequest';
import type { Transport } from '@Http/Contract/Transport';
import type { StandardSchema } from '@Http/Contract/StandardSchema';
import type { Result } from '@Http/Contract/Result';
import type { Hooks, Outgoing } from '@Http/Contract/Hooks';
import type { Retry } from '@Http/Contract/RetryOptions';
import type { Auth } from '@Http/Contract/Auth';
import type { Page, Pagination } from '@Http/Contract/Pagination';
import type { GroupMode, GroupOptions, Requests } from '@Http/Contract/Group';

/**
 * @summary A decoder a plugin adds, with its place in the chain and the formats of `.as()` it reads.
 */
export interface Placed {
    /** The decoder. */
    decoder: Decoder<unknown>;
    /** Its place in the chain: a lower rank is asked first; no rank keeps it out of the chain. */
    rank?: number;
    /** The formats of `.as()` it decodes. */
    formats?: string[];
}

/**
 * @summary What a plugin is at runtime: the parts it adds to a client. Its public type is `Plugin`.
 */
export interface Extension {
    /** The name of the plugin; a client keeps one plugin per name. */
    readonly name: string;
    /** Decoders for the chain and for `.as()`. */
    readonly parsers?: readonly Placed[];
    /** Picks the transport of a request with progress listeners; a `fetch` transport calls the `fetch` of the client. */
    readonly transport?: (url: string | Request, options: ProgressOptions, send?: Fetch) => Transport;
    /** Creates the sharing of a client (dedupe, cache) in front of the sharing of the plugins installed before. */
    readonly share?: (next: Sharing | null) => Sharing;
    /** Opens a stream of server events through the client. */
    readonly open?: (kernel: Kernel, url: string, options: StreamOptions) => StreamRequest;
    /** Opens a stream of NDJSON values through the client. */
    readonly feed?: (kernel: Kernel, url: string, options: NdjsonOptions) => NdjsonRequest;
    /** Refuses a URL before anything is sent: the same-origin plugin throws for another origin than `baseUrl`. */
    readonly guard?: (base: string | undefined, url: string) => void;
    /** Sends a request and repeats its failed attempts; the transport sends each attempt with its timeout. */
    readonly retry?: (request: Outgoing, retry: Retry, transport: Transport) => Promise<Response>;
    /**
     * Runs the hooks of a client around one request: the `beforeRequest` hooks, `send` with the request they return,
     * then the `afterResponse` hooks; `hooks` are the hooks of each `extend()`, the oldest first.
     */
    readonly hook?: (
        hooks: readonly Hooks[],
        request: Outgoing,
        send: (request: Outgoing) => Promise<Response>
    ) => Promise<Response>;
    /**
     * Signs a request with the token of `auth` and sends it again with a renewed token after a `401`; `send` sends it
     * through the hooks and the rest of the client.
     */
    readonly authorize?: (
        auth: Auth,
        request: Outgoing,
        send: (request: Outgoing) => Promise<Response>
    ) => Promise<Response>;
    /** Walks the pages of a request: `page()` opens the first one, `page(url)` the next. */
    readonly paginate?: <T, E>(page: Page<T, E>, options: Pagination<T>) => AsyncIterable<Result<T, E>>;
    /** Sends a group of requests and ends it like a method of `Promise` (queue plugin). */
    readonly group?: (mode: GroupMode, requests: Requests, options?: GroupOptions) => Promise<unknown>;
    /** The `fetch` that answers every request of the client instead of the network: the mock plugin. */
    readonly fetch?: Fetch;
    /**
     * Re-reads a text body in the charset its `Content-Type` declares and gives the decoders a UTF-8 response
     * instead (charset plugin); `format` is the format of `.as()`, when the request names one.
     */
    readonly recode?: (response: Response, format?: string) => Promise<Response>;
    /** Validates the decoded data of a 2xx response with a Standard Schema. */
    readonly check?: (data: unknown, schema: StandardSchema, response: Response) => Promise<Result<unknown, unknown>>;
}
