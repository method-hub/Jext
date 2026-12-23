import type HttpError from '@Http/Error/HttpError';

/**
 * @summary What a plugin may ask of the client that installed it.
 */
export interface Kernel {
    /**
     * @summary Sends one request as the client does, with its `baseUrl`, headers and hooks, without retries.
     *
     * @param url - The resource URL.
     * @param init - The settings of the request.
     * @returns The response after the `afterResponse` hooks.
     */
    exchange(url: string, init: RequestInit): Promise<Response>;

    /**
     * @summary Builds the error of an error status, with its body decoded by `errorAs` or the chain of the client.
     *
     * @param response - The response with an error status.
     * @returns The error.
     */
    failure(response: Response): Promise<HttpError>;
}
