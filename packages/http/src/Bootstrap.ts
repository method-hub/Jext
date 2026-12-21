import type { Http as Client } from '@Http/Contract/Client';
import EmptyParser from '@Http/Parsers/EmptyParser';
import JsonParser from '@Http/Parsers/JsonParser';
import TextParser from '@Http/Parsers/TextParser';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';

/**
 * @summary Factory that assembles the core client: JSON and text, without plugins.
 *
 * @description The core chain is `EmptyParser`, `JsonParser`, `TextParser`; the rank of each decoder leaves room
 * for the decoders of the plugins between them (`docs/en/formats.md` lists every rank). A response that no decoder
 * accepts is an `ArrayBuffer`. `.as()` reads `json` and `text`; plugins add the other formats.
 */
export default class Bootstrap {
    /**
     * @summary Builds the core chain and initializes the client.
     *
     * @returns A ready-to-use client without plugins.
     *
     * @example
     * const http = new Bootstrap().init();
     */
    public init(): Client {
        const json = new JsonParser();
        const text = new TextParser();
        const kit = new Kit([
            { decoder: new EmptyParser(), rank: 0 },
            { decoder: json, rank: 10, formats: ['json'] },
            { decoder: text, rank: 120, formats: ['text'] },
        ]);

        return new Http(kit) as unknown as Client;
    }
}
