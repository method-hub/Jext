import type { MockAnswer, MockHandler, Routes } from '@Http/Contract/Mock';
import HttpError from '@Http/Error/HttpError';

/**
 * @summary A route of the mock plugin: its method, the pattern of its URL and its answer.
 */
interface Route {
    /** The method in upper case, `null` for any method. */
    method: string | null;
    /** The segments of the path, with the origin first when the route has one; `:name` takes any one segment. */
    pattern: string[];
    /** Whether the route names an origin (`https://api.example.com/me`), so the origin is compared too. */
    absolute: boolean;
    /** The answer, or the function that returns it. */
    answer: MockHandler | MockAnswer;
}

/**
 * @summary Answers requests from routes instead of the network: the `fetch` of the mock plugin.
 *
 * @description A request goes through the whole client (`baseUrl`, headers, token, hooks, queue, retries,
 * decoders) and only `fetch` is replaced. The first route whose method and URL match answers it: a `Response` is
 * returned as it is, any other value as JSON with status 200 (`undefined` as an empty 204). A request that no route
 * matches fails with an `HttpError`, so a test never reaches the network by mistake. An aborted request fails with
 * the reason of its signal, as `fetch` does. A relative URL of a client without `baseUrl` is read against the page,
 * or against `http://localhost` in Node.
 */
export default class Mocker {
    private readonly routes: readonly Route[];

    /**
     * @summary Reads the routes.
     *
     * @param routes - `'GET /users/:id'` or `'/users'` (any method), each with its answer.
     */
    constructor(routes: Routes) {
        this.routes = Object.entries(routes).map(([key, answer]) => {
            const [first, second] = key.trim().split(/\s+/);
            const target = second ?? first;
            const absolute = target.includes('://');

            return {
                method: second ? first.toUpperCase() : null,
                pattern: Mocker.segments(absolute ? new URL(target) : null, target),
                absolute,
                answer,
            };
        });
    }

    /**
     * @summary Answers a request like `fetch`.
     *
     * @param url - The URL or a `Request`.
     * @param init - The settings of the request.
     * @returns The response of the first route that matches.
     * @throws {HttpError} When no route matches the request.
     * @see tests/Unit/Transport/Mocker
     */
    public async fetch(url: string | Request, init: RequestInit = {}): Promise<Response> {
        // A relative URL without baseUrl works in Node too: it is read against the page, or against localhost
        const base = (globalThis.location as Location | undefined)?.href ?? 'http://localhost';
        const request = new Request(typeof url === 'string' ? new URL(url, base) : url, init);
        const address = new URL(request.url);

        request.signal.throwIfAborted();

        for (const route of this.routes) {
            const params = this.match(route, request.method, address);

            if (params) {
                const { answer } = route;
                const value =
                    typeof answer === 'function'
                        ? await (answer as MockHandler)({ request, url: address, params })
                        : answer;

                return Mocker.respond(value);
            }
        }

        throw new HttpError(`No mock for ${request.method} ${address.pathname}`, {
            status: 0,
            response: null,
            data: null,
        });
    }

    /**
     * @summary The parameters of a route that matches a request, `null` when it does not match.
     *
     * @param route - The route.
     * @param method - The method of the request.
     * @param address - The URL of the request.
     * @returns The `:name` segments of the route with their values.
     */
    private match(route: Route, method: string, address: URL): Record<string, string> | null {
        const segments = Mocker.segments(route.absolute ? address : null, address.pathname);
        const params: Record<string, string> = {};
        const same = route.method === null || route.method === method;

        if (!same || segments.length !== route.pattern.length) {
            return null;
        }

        const matches = route.pattern.every((part, index) => {
            if (part.startsWith(':')) {
                params[part.slice(1)] = decodeURIComponent(segments[index]);

                return true;
            }

            return part === segments[index];
        });

        return matches ? params : null;
    }

    /**
     * @summary The segments of a path, after the origin when one is given; empty segments are left out, so
     * `/users/` matches `/users`.
     *
     * @param origin - The URL whose origin comes first, `null` for a path alone.
     * @param path - The path, or the full URL when `origin` is given.
     * @returns The segments.
     */
    private static segments(origin: URL | null, path: string): string[] {
        const parts = (origin ? origin.pathname : path.split('?')[0]).split('/').filter(Boolean);

        return origin ? [origin.origin, ...parts] : parts;
    }

    /**
     * @summary Turns an answer into a response: a `Response` as it is, `undefined` as 204, anything else as JSON.
     *
     * @param answer - The answer of the route.
     * @returns The response.
     */
    private static respond(answer: MockAnswer): Response {
        if (answer instanceof Response) {
            return answer;
        }

        return typeof answer === 'undefined' ? new Response(null, { status: 204 }) : Response.json(answer);
    }
}
