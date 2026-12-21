/**
 * @summary What a stream of server events remembers for its next connection: the last event id and the wait.
 *
 * @description `SseParser` writes it while it reads: `id` when an event block ends, with or without `data:` lines
 * (an empty `id:` clears it), and `retry` as soon as the field arrives. `Reconnection` reads it for
 * `Last-Event-ID` and the wait before a reconnect, so it outlives one connection.
 */
export interface EventCursor {
    /** The last event id of the stream, empty when the server never sent one or cleared it. */
    id: string;
    /** The reconnection time in ms from the last `retry:` field, `null` when none arrived. */
    retry: number | null;
}
