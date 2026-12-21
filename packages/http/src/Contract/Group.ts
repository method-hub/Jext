import type HttpError from '@Http/Error/HttpError';
import type { Result } from '@Http/Contract/Result';
import type { QueueOptions } from '@Http/Contract/QueueOptions';

/**
 * @summary A request a group takes: one that `http.get()` and the other helpers return, not sent yet.
 *
 * @description The group gives it its signal with `.signal()`, so it can cancel the requests it no longer needs.
 *
 * @template T - The type of the decoded body of a successful response.
 * @template E - The type of the decoded body of an error response.
 */
export interface Grouped<T = unknown, E = unknown> extends PromiseLike<Result<T, E>> {
    /**
     * @summary The same request with a signal added to its own.
     *
     * @param signal - The signal of the group.
     * @returns The request with both signals.
     */
    signal(signal: AbortSignal): PromiseLike<Result<T, E>>;
}

/**
 * @summary The requests of a group: an array, whose results come back as a tuple, or an object, whose results come
 * back under the same keys.
 */
export type Requests = readonly Grouped[] | Readonly<Record<string, Grouped>>;

/**
 * @summary How a group sends its requests.
 *
 * @description `limit` and `rate` hold back this group only; the `queue` of the client still applies to each request.
 */
export interface GroupOptions extends QueueOptions {
    /** Cancels every request of the group that is still running or waiting. */
    signal?: AbortSignal;
    /** The time the whole group may take, in ms; then its requests are cancelled. */
    timeout?: number;
    /** Called each time a request of the group ends, until the group has its result. */
    onProgress?: (done: number, total: number) => void;
}

/**
 * @summary The result of one request of a group.
 *
 * @template R - The request.
 */
export type Settled<R> = R extends PromiseLike<infer S> ? S : never;

/**
 * @summary The data of a request that succeeded.
 *
 * @template R - The request.
 */
export type SettledData<R> =
    Settled<R> extends infer S
        ? S extends {
              /** `null` on a success. */
              error: null;
              /** The decoded body. */
              data: infer D;
          }
            ? D
            : never
        : never;

/**
 * @summary The error of a request that failed.
 *
 * @template R - The request.
 */
export type SettledError<R> =
    Settled<R> extends infer S
        ? S extends {
              /** `null` on a failure. */
              data: null;
              /** What went wrong. */
              error: infer X;
          }
            ? X
            : never
        : never;

/**
 * @summary One request of the group, whichever it is: an item of the array or a value of the object.
 *
 * @template G - The requests.
 */
export type GroupItem<G> = G extends readonly unknown[] ? G[number] : G[keyof G];

/**
 * @summary The data of every request of a group, as a tuple or under the keys of the object.
 *
 * @template G - The requests.
 */
export type GroupData<G> = { -readonly [K in keyof G]: SettledData<G[K]> };

/**
 * @summary The result of every request of a group, as a tuple or under the keys of the object.
 *
 * @template G - The requests.
 */
export type GroupResults<G> = { -readonly [K in keyof G]: Settled<G[K]> };

/**
 * @summary The error any request of a group may end with.
 *
 * @template G - The requests.
 */
export type GroupError<G> = SettledError<GroupItem<G>>;

/**
 * @summary What `http.all()` resolves with: the data of every request, or the first error.
 *
 * @template T - The data.
 * @template E - The error.
 */
export type Outcome<T, E = HttpError> =
    | {
          /** The data of every request. */
          data: T;
          /** Always `null` when there is data. */
          error: null;
      }
    | {
          /** Always `null` when there is an error. */
          data: null;
          /** The first error: the other requests were cancelled. */
          error: E;
      };

/**
 * @summary How a group ends: `all`, `allSettled`, `any` or `race`, like the methods of `Promise`.
 */
export type GroupMode = 'all' | 'allSettled' | 'any' | 'race';
