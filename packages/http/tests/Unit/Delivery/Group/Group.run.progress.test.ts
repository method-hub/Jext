import { describe, expect, it, vi } from 'vitest';
import Group from '@Http/Delivery/Group';
import HttpError from '@Http/Error/HttpError';
import type { Grouped } from '@Http/Contract/Group';
import type { Result } from '@Http/Contract/Result';

/**
 * @summary A request of the group that ends after `ms` with `result`, or with an error once its signal aborts.
 *
 * @param ms - The time it takes.
 * @param result - What it ends with.
 * @param seen - Collects the signals the group gives it.
 * @returns The request.
 */
function later<T>(ms: number, result: Result<T>, seen: AbortSignal[] = []): Grouped<T> {
    const run = (signal?: AbortSignal): Promise<Result<T>> =>
        new Promise((resolve) => {
            const timer = setTimeout(() => resolve(result), ms);
            const failure = { status: 0, response: null, data: null };

            const abort = (): void => {
                clearTimeout(timer);
                resolve({ data: null, error: new HttpError('The request got no response', failure) });
            };

            // Like fetch: a signal aborted already ends the request at once
            if (signal?.aborted) {
                abort();
            }

            signal?.addEventListener('abort', abort);
        });

    return {
        then: (done, fail) => run().then(done, fail),
        signal: (signal) => {
            seen.push(signal);

            return { then: (done, fail) => run(signal).then(done, fail) };
        },
    };
}

/**
 * @summary A successful result.
 *
 * @param data - The data.
 * @returns The result.
 */
function ok<T>(data: T): Result<T> {
    return { data, error: null, response: new Response() };
}

describe('Group.run should report each request that ends until the group has its result', () => {
    it('when race ends with its first request', async () => {
        const onProgress = vi.fn();
        const requests = [later(1, ok('first')), later(1000, ok('slow')), later(1000, ok('slower'))];

        await Group.run('race', requests, { onProgress });
        await new Promise((resolve) => setTimeout(resolve, 10));

        expect(onProgress.mock.calls).toEqual([[1, 3]]);
    });

    it('when allSettled waits for every request', async () => {
        const onProgress = vi.fn();
        const requests = [later(1, ok('a')), later(5, ok('b'))];

        await Group.run('allSettled', requests, { onProgress });

        expect(onProgress.mock.calls).toEqual([
            [1, 2],
            [2, 2],
        ]);
    });
});
