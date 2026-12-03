import type { AfterResponse, BeforeRequest, Hooks, Outgoing } from '@Http/Contract/Hooks';
import HttpError from '@Http/Error/HttpError';

/**
 * @summary Runs the hooks of a client in order, each one with what the one before returned.
 *
 * @description A hook that throws or rejects becomes an `HttpError` with the message
 * `A beforeRequest hook failed` (status `0`, no response) or `An afterResponse hook failed` (the status and the
 * response it got), and the error of the hook as `cause`.
 */
export default class HookRunner {
    private readonly before: ReadonlyArray<BeforeRequest>;
    private readonly after: ReadonlyArray<AfterResponse>;

    constructor(hooks: Hooks = {}) {
        this.before = hooks.beforeRequest ?? [];
        this.after = hooks.afterResponse ?? [];
    }

    /**
     * @summary Hooks of both clients: the hooks of `this` first, then `hooks`.
     *
     * @param hooks - The hooks of the new client.
     * @returns The hooks to give to the new client.
     * @see tests/Unit/Delivery/HookRunner
     */
    public concat(hooks: Hooks = {}): Hooks {
        return {
            beforeRequest: [...this.before, ...(hooks.beforeRequest ?? [])],
            afterResponse: [...this.after, ...(hooks.afterResponse ?? [])],
        };
    }

    /**
     * @summary Whether the client has no hooks, so a request can skip them.
     *
     * @returns `true` when there is no `beforeRequest` and no `afterResponse` hook.
     * @see tests/Unit/Delivery/HookRunner
     */
    public idle(): boolean {
        return this.before.length === 0 && this.after.length === 0;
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
                current = (await hook(current)) ?? current;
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
                current = HookRunner.replace(current, await hook(current, request));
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
}
