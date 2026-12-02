import { describe, expect, it } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import { progress } from '@metapraxis/jext-http/progress';
import TextParser from '@Http/Parsers/TextParser';

describe('Http.get should not offer onUploadProgress', () => {
    it('when a request without a body is built', () => {
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }])).extend({ use: [progress] });

        const request = http.get<string>('/files/1');

        // @ts-expect-error: only post, put and patch have a body to upload
        expect(typeof request.onUploadProgress).toBe('function');
        expect(typeof request.onDownloadProgress).toBe('function');
    });
});
