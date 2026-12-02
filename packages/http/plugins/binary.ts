import type { Extension } from '@Http/Contract/Extension';
import type { Plugin } from '@Http/Contract/Plugin';
import BinaryParser from '@Http/Parsers/BinaryParser';
import BlobParser from '@Http/Parsers/BlobParser';
import MediaParser from '@Http/Parsers/MediaParser';

const extension: Extension = {
    name: 'binary',
    parsers: [
        { decoder: new BinaryParser(), rank: 60, formats: ['arrayBuffer'] },
        { decoder: new BlobParser(), rank: 70 },
        { decoder: new MediaParser(), rank: 110, formats: ['blob'] },
    ],
};

/**
 * @summary Decodes files and media: an attachment (`Content-Disposition: attachment`), an image, audio or video is a
 * `Blob`, `application/octet-stream` an `ArrayBuffer`; adds `.as('blob')` and `.as('arrayBuffer')`.
 *
 * @description Without the plugin a body that no decoder accepts is still an `ArrayBuffer`, and an attachment is
 * decoded by its Content-Type.
 *
 * @example
 * import { binary } from '@metapraxis/jext-http/binary';
 *
 * const { data: avatar } = await http.extend({ use: [binary] }).get<Blob>('/avatar.png');
 */
export const binary: Plugin<'blob' | 'arrayBuffer'> = extension;
