/**
 * @summary The error of an aborted signal, shared by the plugins that wait on one (retry, dedupe, progress).
 */
export default class Abort {
    /**
     * @summary The error an aborted request or wait rejects with: the reason of the signal, or an `AbortError`.
     *
     * @param signal - The aborted signal, `null` when there is none.
     * @returns The error.
     * @see tests/Unit/Delivery/Abort
     */
    public static reason(signal: AbortSignal | null): Error {
        const reason: unknown = signal?.reason;

        // Not instanceof Error: a reason made by AbortSignal.timeout() may come from another realm
        return typeof reason === 'object' && reason !== null
            ? (reason as Error)
            : new DOMException('The operation was aborted', 'AbortError');
    }
}
