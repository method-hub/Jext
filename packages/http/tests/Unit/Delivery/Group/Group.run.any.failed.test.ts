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
 * @summary A failed result.
 *
 * @param status - The status of the error.
 * @returns The result.
 */
function failed(status: number): Result<never> {
    const error = new HttpError(`${status}`, { status, response: null, data: null });

    return { data: null, error };
}

describe('Group.run should give an HttpError whose cause lists every error', () => {
    it('when every request of any fails', async () => {
        const requests = [later(1, failed(503)), later(5, failed(404))];

        const result = await Group.run('any', requests);

        expect(result).toHaveProperty('error.message', 'No request of the group succeeded');
        expect(result).toHaveProperty('error.status', 0);
        expect(result).toHaveProperty(['error', 'cause', 1, 'status'], 404);
    });
});
