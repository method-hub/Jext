import type { Auth, Token } from '@Http/Contract/Auth';
import type { Outgoing } from '@Http/Contract/Hooks';
import HttpError from '@Http/Error/HttpError';

/**
 * @summary Signs requests with a token and renews it once after a `401`: the auth plugin.
 *
 * @description Before a request `token()` is asked and the request gets `Authorization: <scheme> <token>`. When the
 * response is a `401`, `refresh()` renews the token and the request is sent once more with the new one. Requests that
 * get a `401` at the same time wait for one `refresh()` together: a renewal in flight is kept per `auth` object until
 * it ends. A request whose token changed while it was in flight is sent again without a renewal. A request with its
 * own `Authorization` header, or with a `ReadableStream` body that cannot be read twice, is sent once as it is.
 */
export default class Authorizer {
    private static readonly renewals = new WeakMap<Auth, Promise<unknown>>();

    /**
     * @summary Sends a signed request and, after a `401`, the same request with a renewed token.
     *
     * @param auth - The token, how to renew it and its scheme.
     * @param request - The request before the hooks.
     * @param send - Sends a request through the hooks and the rest of the client.
     * @returns The response, after the renewed token when the first one got a `401`.
     * @throws {HttpError} When `refresh()` fails: the status is `401`, the response the first one, the cause the error.
     * @see tests/Unit/Delivery/Authorizer
     */
    public static async send(
        auth: Auth,
        request: Outgoing,
        send: (request: Outgoing) => Promise<Response>
    ): Promise<Response> {
        if (Authorizer.carried(request).has('Authorization')) {
            return send(request);
        }

        const used = await auth.token();
        const response = await send(Authorizer.sign(auth, request, used));
        const again = response.status === 401 && auth.refresh && !(request.init.body instanceof ReadableStream);

        if (!again) {
            return response;
        }

        // Renewed only when no one renewed it after this request was signed
        if ((await auth.token()) === used) {
            await Authorizer.renew(auth, response);
        }

        await response.body?.cancel();

        return send(Authorizer.sign(auth, request, await auth.token()));
    }

    /**
     * @summary Calls `refresh()` once for every request that waits for it at the same time.
     *
     * @param auth - The settings whose token is renewed.
     * @param response - The `401` response, for the error.
     * @returns When the token is renewed.
     * @throws {HttpError} When `refresh()` throws or rejects.
     */
    private static async renew(auth: Auth, response: Response): Promise<void> {
        let renewal = Authorizer.renewals.get(auth);

        if (!renewal) {
            renewal = Promise.resolve()
                .then(() => auth.refresh?.())
                .finally(() => Authorizer.renewals.delete(auth));
            Authorizer.renewals.set(auth, renewal);
        }

        try {
            await renewal;
        } catch (cause: unknown) {
            throw new HttpError('The token could not be refreshed after a 401 response', {
                status: 401,
                response,
                data: null,
                cause,
            });
        }
    }

    /**
     * @summary The request with `Authorization` set to the token, or as it was without a token; a `Request` object
     * is cloned, so its body can be sent again.
     *
     * @param auth - The scheme.
     * @param request - The request.
     * @param token - The token.
     * @returns The request to send.
     */
    private static sign(auth: Auth, request: Outgoing, token: Token): Outgoing {
        const { url, init } = request;
        const signed = Authorizer.carried(request);

        if (token) {
            signed.set('Authorization', `${auth.scheme ?? 'Bearer'} ${token}`);
        }

        return { url: url instanceof Request ? url.clone() : url, init: { ...init, headers: signed } };
    }

    /**
     * @summary A copy of the headers of a request: those of its settings, or of the `Request` object when the settings
     * have none, because `fetch` takes the headers of the settings over those of the `Request`.
     *
     * @param request - The request.
     * @returns The headers.
     */
    private static carried({ url, init }: Outgoing): Headers {
        return new Headers(init.headers ?? (url instanceof Request ? url.headers : {}));
    }
}
