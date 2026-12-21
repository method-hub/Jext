import Bootstrap from '@Http/Bootstrap';

export { default as HttpError } from '@Http/Error/HttpError';
export { default as ValidationError } from '@Http/Error/ValidationError';
export type { Result } from '@Http/Contract/Result';
export type {
    HttpRequest,
    BodyRequest,
    Chained,
    RequestBase,
    RequestBody,
    RequestDedupe,
    RequestCache,
    RequestSchema,
    RequestRetry,
    RequestPaginate,
    RequestDownload,
    RequestUpload,
} from '@Http/Contract/HttpRequest';
export type { RequestOptions, BodyRequestOptions } from '@Http/Contract/RequestOptions';
export type { SendOptions } from '@Http/Contract/SendOptions';
export type { Query, QueryValue } from '@Http/Contract/Query';
export type { Payload } from '@Http/Contract/Payload';
export type { Failure } from '@Http/Contract/Failure';
export type { Sender } from '@Http/Contract/Sender';
export type { Streamer, StreamSettings } from '@Http/Contract/Streamer';
export type { ServerEvent } from '@Http/Contract/ServerEvent';
export type { Format, Formats, FormatName, FormatData } from '@Http/Contract/Format';
export type {
    StandardSchema,
    StandardProps,
    StandardResult,
    StandardTypes,
    StandardIssue,
    InferOutput,
} from '@Http/Contract/StandardSchema';
export type { ClientOptions } from '@Http/Contract/ClientOptions';
export type { FetchInit, ExtraRequestInit } from '@Http/Contract/FetchInit';
export type { HeadersInput } from '@Http/Contract/HeadersInput';
export type { Fetch } from '@Http/Contract/Fetch';
export type { Cache } from '@Http/Contract/Cache';
export type { Retry, RetryOptions } from '@Http/Contract/RetryOptions';
export type { Auth, Token } from '@Http/Contract/Auth';
export type { QueueOptions, Rate } from '@Http/Contract/QueueOptions';
export type { Pagination, NextPage, Page } from '@Http/Contract/Pagination';
export type { Routes, MockRequest, MockAnswer, MockHandler } from '@Http/Contract/Mock';
export type { Progress, ProgressListener } from '@Http/Contract/Progress';
export type { StreamRequest, NdjsonRequest } from '@Http/Contract/StreamRequest';
export type { StreamOptions, NdjsonOptions } from '@Http/Contract/StreamOptions';
export type { Reconnect, ReconnectOptions } from '@Http/Contract/Reconnect';
export type { Hooks, Outgoing, BeforeRequest, AfterResponse } from '@Http/Contract/Hooks';
export type { Http, Client, Streaming, Feeding, Caching, Grouping, ExtendOptions } from '@Http/Contract/Client';
export type {
    Grouped,
    Requests,
    GroupOptions,
    GroupMode,
    GroupItem,
    GroupData,
    GroupResults,
    GroupError,
    Outcome,
    Settled,
    SettledData,
    SettledError,
} from '@Http/Contract/Group';
export type { Plugin, Installs } from '@Http/Contract/Plugin';
export type { Feature, Core, Installed } from '@Http/Contract/Feature';
export type { CustomFormat } from '@Http/Contract/CustomFormat';
export type { DecoderOptions } from '@Http/Contract/DecoderOptions';
export type { Data } from '@Http/Contract/Data';

/**
 * @summary Pre-configured fluent HTTP client with automatic content-type detection: the core, JSON and text.
 *
 * @description `http.get/post/put/patch/delete/head()` prepare a request that is sent when awaited, `http.extend()`
 * makes a client with shared settings and installs plugins (`sse`, `progress`, `dedupe`, `xml`, `csv`, `ndjson`,
 * `html`, `form`, `binary`, or `all`), each from its own subpath; `decoder()` makes a plugin for a format of the
 * application. Nothing is thrown: every request resolves with
 * `{ data, error }`.
 *
 * @example
 * import { http } from '@metapraxis/jext-http';
 *
 * const { data: user, error } = await http.get<User>('/api/users/1');
 */
// Pure: a bundle that imports only a type or HttpError drops the client
export const http = /* @__PURE__ */ new Bootstrap().init();
