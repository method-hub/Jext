import type { Extension, Placed } from '@Http/Contract/Extension';
import type { ProgressOptions } from '@Http/Contract/Progress';
import type { Sharing } from '@Http/Contract/Sharing';
import type { Transport } from '@Http/Contract/Transport';
import type { Fetch } from '@Http/Contract/Fetch';
import HttpError from '@Http/Error/HttpError';
import EmptyParser from '@Http/Parsers/EmptyParser';
import Picker from '@Http/Root/Picker';
import Root from '@Http/Root/Root';

/**
 * @summary What a client is built from: the decoders of the core and the plugins installed on top of them.
 *
 * @description Builds the chain that detects the format by Content-Type, ordered by the rank of each decoder, and
 * the `Picker` of `.as()`. Asks the plugins for what the core leaves out: the transport of a request with progress
 * listeners, the sharing of identical requests, the streams of server events and of NDJSON. A part that no installed plugin adds
 * is an `HttpError` that names it.
 */
export default class Kit {
    private readonly globalTransport: Transport = { send: (url, init) => fetch(url, init) };
    private readonly pluginFetch?: Fetch;
    private readonly recode?: Extension['recode'];
    private readonly placed: readonly Placed[];
    private readonly extensions: readonly Extension[];
    private readonly chain = new Root<unknown>();
    private readonly picker: Picker;
    private readonly lastUntyped?: Placed['decoder'];

    constructor(placed: readonly Placed[], extensions: readonly Extension[] = []) {
        this.placed = placed;
        this.extensions = extensions;
        this.pluginFetch = extensions.find((extension) => extension.fetch)?.fetch;
        this.recode = extensions.find((extension) => extension.recode)?.recode;

        const all = [...placed, ...extensions.flatMap((extension) => extension.parsers ?? [])];
        const formats: Partial<Record<string, Placed['decoder']>> = {};

        all.filter((entry) => typeof entry.rank === 'number')
            .sort((a, b) => (a.rank as number) - (b.rank as number))
            .forEach((entry) => this.chain.add(entry.decoder));
        all.forEach((entry) => entry.formats?.forEach((format) => (formats[format] = entry.decoder)));
        this.lastUntyped = [...this.chain.parsers.values()].reverse().find((decoder) => !decoder.requiresContentType);
        this.picker = new Picker(new EmptyParser(), formats);
    }

    /**
     * @summary Returns a kit with these plugins installed too; a plugin already installed is not added again.
     *
     * @param plugins - The plugins to install.
     * @returns A new kit, or this one when nothing is new.
     * @see tests/Unit/Root/Kit
     */
    public with(plugins: readonly Extension[]): Kit {
        const names = new Set(this.extensions.map((extension) => extension.name));
        const added = plugins.filter((plugin) => !names.has(plugin.name) && names.add(plugin.name));

        return added.length > 0 ? new Kit(this.placed, [...this.extensions, ...added]) : this;
    }

    /**
     * @summary Decodes a response by its Content-Type with the chain; the charset plugin, when installed, first
     * turns a body in another charset into UTF-8.
     *
     * @param response - The response.
     * @returns The decoded body.
     * @see tests/Unit/Root/Kit
     */
    public decode(response: Response): Promise<unknown> {
        const read = (body: Response): Promise<unknown> => this.chain.decode(body, this.lastUntyped);

        // Without the plugin nothing is awaited: each await is one more turn of the microtask queue
        return this.recode ? this.recode(response).then(read) : read(response);
    }

    /**
     * @summary Decodes a response with the decoder of the format given to `.as()`; `'response'` gives the response
     * itself, its body not read. The charset plugin, when installed, first turns a body in another charset into UTF-8.
     *
     * @param response - The response.
     * @param format - The format.
     * @returns The decoded body.
     * @throws {HttpError} When no installed plugin decodes the format.
     * @see tests/Unit/Root/Kit
     */
    public pick(response: Response, format: string): Promise<unknown> {
        if (format === 'response') {
            return Promise.resolve(response);
        }

        if (!this.picker.has(format)) {
            throw Kit.missing(format);
        }

        const read = (body: Response): Promise<unknown> => this.picker.decode(body, format);

        return this.recode ? this.recode(response, format).then(read) : read(response);
    }

    /**
     * @summary The transport of a request: `fetch` (the global one, or the `fetch` of the client), or the one of the
     * progress plugin when the request has a progress listener.
     *
     * @param url - The URL or a `Request`.
     * @param options - The progress listeners.
     * @param send - The `fetch` of the client, when it has one.
     * @returns The transport.
     * @throws {HttpError} When the request has a progress listener and the progress plugin is not installed.
     * @see tests/Unit/Root/Kit
     */
    public transport(url: string | Request, options: ProgressOptions, send?: Fetch): Transport {
        const sender = this.pluginFetch ?? send;

        if (!options.onUploadProgress && !options.onDownloadProgress) {
            // Called as a plain function: the global fetch throws "Illegal invocation" when called as a method
            return sender ? { send: (target, init) => sender(target, init) } : this.globalTransport;
        }

        return this.part('transport', 'progress')(url, options, sender ?? fetch);
    }

    /**
     * @summary The `fetch` that sends the requests of the client: the one of the mock plugin, then the `fetch` of
     * the client, then the global one.
     *
     * @param send - The `fetch` of the client, when it has one.
     * @returns The `fetch`.
     * @see tests/Unit/Root/Kit
     */
    public fetch(send?: Fetch): Fetch {
        // The mock wins over the fetch of the client: a test with a mock never reaches the network
        return this.pluginFetch ?? send ?? fetch;
    }

    /**
     * @summary Creates the sharing of a client: the sharings of the installed plugins chained in the order of
     * installation, the last one in front.
     *
     * @returns The sharing, `null` when no plugin adds one (dedupe, cache).
     * @see tests/Unit/Root/Kit
     */
    public share(): Sharing | null {
        return this.extensions.reduce<Sharing | null>((next, extension) => extension.share?.(next) ?? next, null);
    }

    /**
     * @summary The part of the first installed plugin that adds it: the transport, the stream of server events, the
     * stream of NDJSON, the check of the data, the guard of the URL, the retries, the hooks, the token or the pages.
     *
     * @description `Http` calls every part through it directly: a method per part here would only pass the arguments
     * on and cost bytes in the core.
     * @param key - The part.
     * @param feature - The feature the part gives, for the error.
     * @returns The part.
     * @throws {HttpError} When no installed plugin adds the part.
     * @see tests/Unit/Root/Kit
     */
    public part<
        K extends
            'transport' | 'open' | 'feed' | 'check' | 'guard' | 'retry' | 'hook' | 'authorize' | 'paginate' | 'group',
    >(key: K, feature: string): NonNullable<Extension[K]> {
        const part = this.extensions.find((extension) => extension[key])?.[key];

        if (!part) {
            throw Kit.missing(feature);
        }

        return part;
    }

    /**
     * @summary The error of a feature that no installed plugin adds.
     *
     * @param feature - The feature: a format of `.as()`, `progress`, `dedupe`, `sse` or `ndjson`.
     * @returns The error.
     */
    public static missing(feature: string): HttpError {
        const message = `No plugin adds "${feature}": install it with http.extend({ use: [plugin] })`;

        return new HttpError(message, { status: 0, response: null, data: null });
    }
}
