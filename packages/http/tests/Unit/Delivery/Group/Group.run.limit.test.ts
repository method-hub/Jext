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

describe('Group.run should keep no more than limit requests in flight', () => {
    it('when the group has a limit of 2', async () => {
        let running = 0;
        let most = 0;
        const counted = (request: Grouped<number>): Grouped<number> => ({
            then: (done, fail) => request.then(done, fail),
            signal: (signal) => ({
                then: (done, fail) => {
                    running += 1;
                    most = Math.max(most, running);

                    return request
                        .signal(signal)
                        .then((result) => {
                            running -= 1;

                            return result;
                        })
                        .then(done, fail);
                },
            }),
        });
        const requests = [1, 2, 3, 4, 5].map((value) => counted(later(10, ok(value))));

        const result = await Group.run('all', requests, { limit: 2 });

        expect(result).toEqual({ data: [1, 2, 3, 4, 5], error: null });
        expect(most).toBe(2);
    });
});
