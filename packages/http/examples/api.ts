/**
 * Where the lesson server listens: `npm run examples:serve -w @metapraxis/jext-http`. Every lesson builds its URLs from
 * it when it sends a request, so a new address reaches every lesson through this live binding.
 */
export let API = 'http://localhost:4000';

/**
 * @summary Points every lesson at another lesson server: a test starts its own on a free port.
 *
 * @param origin - The origin of that server, `http://127.0.0.1:<port>`.
 */
export function useApi(origin: string): void {
    API = origin;
}
