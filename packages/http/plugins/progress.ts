import type { Extension } from '@Http/Contract/Extension';
import type { Plugin } from '@Http/Contract/Plugin';
import FetchTransport from '@Http/Transport/FetchTransport';
import XhrTransport from '@Http/Transport/XhrTransport';

const extension: Extension = {
    name: 'progress',
    // XHR for an upload listener, because fetch cannot report upload progress; there is no XHR in Node. A download
    // goes through the fetch of the client, as without the plugin
    transport: (url, { onUploadProgress, onDownloadProgress }, send) => {
        const xhr = typeof XMLHttpRequest === 'function' && !(url instanceof Request);

        return onUploadProgress && xhr
            ? new XhrTransport(onUploadProgress, onDownloadProgress ?? null)
            : new FetchTransport(onDownloadProgress ?? null, send);
    },
};

/**
 * @summary Reports the progress of the bodies: adds `.onUploadProgress()` to `post`, `put`, `patch` and `delete` and
 * `.onDownloadProgress()` to every request.
 *
 * @description An upload goes through `XMLHttpRequest`, a download through `fetch` with the body counted as it
 * arrives.
 *
 * @example
 * import { progress } from '@metapraxis/jext-http/progress';
 *
 * const api = http.extend({ use: [progress] });
 * await api.post('/api/upload').body(file).onUploadProgress(({ percent }) => (bar.value = percent ?? 0));
 */
export const progress: Plugin<'progress'> = extension;
