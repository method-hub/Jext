import type { Decoding } from '@Http/Contract/Decoding';
import type { DeliveryOptions } from '@Http/Contract/DeliveryOptions';
import type { Feature, Installed } from '@Http/Contract/Feature';
import type { ProgressListener } from '@Http/Contract/Progress';

/**
 * @summary The third argument of `send()`: how the response is decoded, how the request travels and who hears its
 * progress.
 *
 * @template F - The features of the client: the progress listeners need the progress plugin.
 */
export interface SendOptions<F extends Feature = Feature> extends Decoding<F>, DeliveryOptions<F> {
    /** Called while the body of the request is sent. */
    onUploadProgress?: Installed<'progress', F, ProgressListener>;
    /** Called while the body of the response is received. */
    onDownloadProgress?: Installed<'progress', F, ProgressListener>;
}
