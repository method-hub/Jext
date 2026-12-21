import { describe, expect, it } from 'vitest';
import type { Transport } from '@Http/Contract/Transport';
import Kit from '@Http/Root/Kit';

describe('Kit.transport should throw an HttpError that names the progress plugin', () => {
    it.each(['onUploadProgress', 'onDownloadProgress'])('when the request has %s', (listener) => {
        const kit = new Kit([]);

        const transport = (): Transport => kit.transport('https://api.example.com/files', { [listener]: () => 0 });

        expect(transport).toThrow('No plugin adds "progress"');
    });
});
