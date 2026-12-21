import { describe, expect, it } from 'vitest';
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

describe('Group.run should cancel every request when the signal of the group aborts', () => {
    it('when the caller aborts allSettled', async () => {
        const controller = new AbortController();
        const requests = [later(1000, ok('a')), later(1000, ok('b'))];
        const pending = Group.run('allSettled', requests, { signal: controller.signal });

        controller.abort();

        const results = (await pending) as Array<Result<string>>;

        expect(results.map((result) => result.error?.status)).toEqual([0, 0]);
    });
});
