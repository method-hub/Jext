import type { Decoder } from '@Http/Contract/Decoder';
import type { Data } from '@Http/Contract/Data';
import type { EventCursor } from '@Http/Contract/EventCursor';
import type { ServerEvent } from '@Http/Contract/ServerEvent';

const TYPE = 'text/event-stream';

/**
 * @summary The event being built while its lines arrive.
 */
interface Draft {
    /** The `event:` field, empty until one arrives. */
    event: string;
    /** Every `data:` line of the event. */
    data: string[];
    /** The `id:` of the block, the last event id until one arrives; it becomes the last event id when the block ends. */
    id: string;
}

/**
 * @summary Decoder for Server-Sent Events (`text/event-stream`).
 *
 * @description Returns an async iterable that reads the body as it arrives and yields one `ServerEvent`
 * per blank-line-terminated block, following the WHATWG event stream format. Iterate it with `for await`.
 */
export default class SseParser implements Decoder<AsyncIterable<ServerEvent>> {
    public readonly requiresContentType = true;

    /**
     * @summary Accepts `text/event-stream`.
     *
     * @param data - The response with its Content-Type and Content-Disposition already read.
     * @returns `true` when this decoder handles the response.
     * @see tests/Unit/Parsers/SseParser
     */
    public parse({ contentType }: Data): boolean {
        return SseParser.accepts(contentType);
    }

    /**
     * @summary Whether a Content-Type is `text/event-stream`: the media type before `;` must match it whole.
     *
     * @param contentType - The Content-Type, lower case.
     * @returns `true` for `text/event-stream` with or without parameters, `false` for `text/event-streaming`.
     * @see tests/Unit/Parsers/SseParser
     */
    public static accepts(contentType: string): boolean {
        const [type] = contentType.split(';');

        return type.trim() === TYPE;
    }

    /**
     * @summary Starts reading the body as events; nothing is read until the iterable is iterated.
     *
     * @param response - The accepted response.
     * @returns The events of the stream, read with `for await`.
     * @see tests/Unit/Parsers/SseParser
     */
    public wrap(response: Response): Promise<AsyncIterable<ServerEvent>> {
        return Promise.resolve(this.events(response.body, { id: '', retry: null }));
    }

    /**
     * @summary Groups the lines into events: an empty line ends an event.
     *
     * @description The cursor carries the last event id and `retry` from one connection to the next: a block
     * without `data:` lines yields no event but still sets them, as the WHATWG format says.
     *
     * @param body - The body of the response.
     * @param cursor - The last event id and `retry` of the stream; updated while the body is read.
     * @returns The events of the stream.
     * @see tests/Unit/Parsers/SseParser
     */
    public async *events(
        body: ReadableStream<Uint8Array> | null,
        cursor: EventCursor
    ): AsyncGenerator<ServerEvent, void, undefined> {
        const draft: Draft = { event: '', data: [], id: cursor.id };

        for await (const line of this.lines(body)) {
            if (line !== '') {
                this.apply(draft, cursor, line);
                continue;
            }

            const event = this.dispatch(draft, cursor);

            if (event) {
                yield event;
            }
        }
    }

    /**
     * @summary Reads the body as it arrives and yields its complete lines.
     *
     * @description Yields complete lines only. A line without a terminator at the end of the stream belongs to an
     * unfinished event, which the format says to discard, so it is never yielded.
     *
     * @param body - The body of the response, `null` when it has none.
     * @returns The lines without their terminators.
     */
    private async *lines(body: ReadableStream<Uint8Array> | null): AsyncGenerator<string, void, undefined> {
        if (body === null) {
            return;
        }

        const reader = body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let done = false;

        try {
            while (!done) {
                const chunk = await reader.read();

                ({ done } = chunk);
                // Until the stream ends, a trailing \r stays in the buffer: its \n may arrive in the next chunk.
                const breaks = done ? /\r\n|\r|\n/ : /\r\n|\r(?!$)|\n/;
                const lines = (buffer + decoder.decode(chunk.value, { stream: !done })).split(breaks);

                // split() always returns at least one element: the unfinished last line
                buffer = lines.pop() ?? '';
                yield* lines;
            }
        } finally {
            // A loop that ends early (break, return, a thrown error) closes the body instead of leaving it locked
            reader.cancel().catch(() => null);
        }
    }

    /**
     * @summary Applies one `field: value` line to the event being built; unknown fields are ignored.
     *
     * @param draft - The event being built.
     * @param cursor - The last event id and `retry` of the stream: `retry:` applies at once.
     * @param line - A non-empty line of the stream.
     */
    private apply(draft: Draft, cursor: EventCursor, line: string): void {
        const colon = line.indexOf(':');
        const field = colon === -1 ? line : line.slice(0, colon);
        const value = colon === -1 ? '' : line.slice(colon + 1).replace(/^ /, '');

        if (field === 'event') {
            draft.event = value;
        } else if (field === 'data') {
            draft.data.push(value);
        } else if (field === 'id' && !value.includes('\0')) {
            draft.id = value;
        } else if (field === 'retry' && /^\d+$/.test(value)) {
            cursor.retry = Number(value);
        }
    }

    /**
     * @summary Ends the event being built: its id becomes the last event id, and its `event` and `data` reset.
     *
     * @param draft - The event being built.
     * @param cursor - The last event id and `retry` of the stream.
     * @returns The event, or `null` when it has no `data:` line.
     */
    private dispatch(draft: Draft, cursor: EventCursor): ServerEvent | null {
        cursor.id = draft.id;

        const event = {
            event: draft.event || 'message',
            data: draft.data.join('\n'),
            id: cursor.id,
            retry: cursor.retry,
        };
        const hasData = draft.data.length > 0;

        draft.event = '';
        draft.data = [];

        return hasData ? event : null;
    }
}
