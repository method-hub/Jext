import type { CustomFormat } from '@Http/Contract/CustomFormat';
import type { Format } from '@Http/Contract/Format';

/**
 * @summary What a client can do beyond sending a request: a format for `.as()`, or a feature a plugin adds.
 *
 * @description A client type carries the features it has, so methods and formats appear in TypeScript only once
 * their plugin is installed: `'sse'` adds `http.sse()` and `.as('sse')`, `'progress'` the progress listeners,
 * `'dedupe'` sharing of identical requests, `'cache'` the `cache` option, `'schema'` `.schema()`, `'retry'` `.retry()`, `'auth'` the `auth` option, `'queue'` the `queue` option,
 * `'paginate'` `.paginate()`, and each format its `.as()`; a format made with `decoder()` is a
 * `CustomFormat`.
 */
export type Feature =
    | Format
    | 'progress'
    | 'dedupe'
    | 'cache'
    | 'schema'
    | 'sameOrigin'
    | 'retry'
    | 'hooks'
    | 'auth'
    | 'queue'
    | 'paginate'
    | CustomFormat;

/**
 * @summary The features of the core, without plugins: JSON and text.
 */
export type Core = 'json' | 'text';

/**
 * @summary `T` when the client has feature `K`, `never` otherwise: an option of a plugin that is not installed
 * cannot be set.
 *
 * @template K - The feature the option needs.
 * @template F - The features of the client.
 * @template T - The type of the option.
 */
export type Installed<K extends Feature, F extends Feature, T> = K extends F ? T : never;
