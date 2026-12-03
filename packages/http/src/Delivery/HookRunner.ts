import type { AfterResponse, BeforeRequest, Hooks, Outgoing } from '@Http/Contract/Hooks';
import HttpError from '@Http/Error/HttpError';

/**
 * @summary Runs the hooks of a client in order, each one with what the one before returned (the hooks plugin).
 *
 * @description A hook that throws or rejects becomes an `HttpError` with the message
 * `A beforeRequest hook failed` (status `0`, no response) or `An afterResponse hook failed` (the status and the
 * response it got), and the error of the hook as `cause`.
 */
export default class HookRunner {
    private static readonly built = new WeakMap<readonly Hooks[], HookRunner>();
    private readonly before: ReadonlyArray<BeforeRequest>;
    private readonly after: ReadonlyArray<AfterResponse>;

    constructor(hooks: Hooks = {}) {
        this.before = hooks.beforeRequest ?? [];
        this.after = hooks.afterResponse ?? [];
    }

    /**
     * @summary Runs the hooks of every client in the chain of `extend()` around one request.
     *
     * @param hooks - The hooks of each `extend()`, the oldest first: their hooks run first.
     * @param request - The request before the hooks.
     * @param send - Sends the request the `beforeRequest` hooks return.
     * @returns The response after the `afterResponse` hooks.
     * @throws {HttpError} When a hook throws or rejects.
     * @see tests/Unit/Delivery/HookRunner
     */
    public static async run(
        hooks: readonly Hooks[],
        request: Outgoing,
        send: (request: Outgoing) => Promise<Response>
    ): Promise<Response> {
        const runner = HookRunner.of(hooks);
        const outgoing = await runner.request(request);
        const response = await send(outgoing);

        return runner.response(response, outgoing);
    }

    /**
     * @summary The runner of a client: its hooks are joined once, at its first request, not for every request.
     *
     * @description A client keeps its list of layers from `extend()` on, so the list is the key; a hook added to a
     * layer after the first request does not run.
     * @param hooks - The hooks of each `extend()`, the oldest first.
     * @returns The runner.
     */
    private static of(hooks: readonly Hooks[]): HookRunner {
        const built = HookRunner.built.get(hooks);

        if (built) {
            return built;
        }

        const runner = new HookRunner({
            beforeRequest: hooks.flatMap((layer) => layer.beforeRequest ?? []),
            afterResponse: hooks.flatMap((layer) => layer.afterResponse ?? []),
        });

        HookRunner.built.set(hooks, runner);

        return runner;
    }

    /**
     * @summary Passes the request through every `beforeRequest` hook and returns the last one.
     *
     * @param request - The request before the hooks.
     * @returns The request after the hooks.
     * @throws {HttpError} When a hook throws or rejects.
     * @see tests/Unit/Delivery/HookRunner
     */
    public async request(request: Outgoing): Promise<Outgoing> {
        let current = request;

        try {
            for (const hook of this.before) {
                const next = hook(current);

                // A hook that returns at once is not awaited: every await is one more turn of the event loop
                current = (HookRunner.pending(next) ? await next : next) ?? current;
            }
        } catch (cause: unknown) {
            throw new HttpError('A beforeRequest hook failed', { status: 0, response: null, data: null, cause });
        }

        return current;
    }

    /**
     * @summary Passes the response through every `afterResponse` hook and returns the last one.
     *
     * @param response - The response before the hooks.
     * @param request - The request that got the response.
     * @returns The response after the hooks.
     * @throws {HttpError} When a hook throws or rejects.
     * @see tests/Unit/Delivery/HookRunner
     */
    public async response(response: Response, request: Outgoing): Promise<Response> {
        let current = response;

        try {
            for (const hook of this.after) {
                const next = hook(current, request);

                current = HookRunner.replace(current, HookRunner.pending(next) ? await next : next);
            }
        } catch (cause: unknown) {
            const failure = { status: current.status, response: current, data: null, cause };

            throw new HttpError('An afterResponse hook failed', failure);
        }

        return current;
    }

    /**
     * @summary The response a hook returned, or the same one; the body of a replaced response is cancelled, since no one
     * reads it, so its connection is freed.
     *
     * @param current - The response the hook got.
     * @param next - What the hook returned.
     * @returns The response for the next hook.
     */
    private static replace(current: Response, next: Response | undefined): Response {
        if (next && next !== current) {
            current.body?.cancel().catch(() => null);
        }

        return next ?? current;
    }

    /**
     * @summary Whether a hook returned a promise or another thenable, which has to be awaited.
     *
     * @param value - What the hook returned.
     * @returns `true` for a thenable; not `instanceof Promise`, which misses a promise of another realm.
     */
    private static pending<T>(value: T | PromiseLike<T>): value is PromiseLike<T> {
        return typeof (value as PromiseLike<T> | null)?.then === 'function';
    }
}
