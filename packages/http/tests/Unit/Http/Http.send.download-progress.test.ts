import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import { progress } from '@metapraxis/jext-http/progress';
import TextParser from '@Http/Parsers/TextParser';
import type { Progress } from '@Http/Contract/Progress';

describe('Http.send should report the download progress and still decode the body', () => {
    beforeEach(() => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('hello', { headers: { 'Content-Length': '5' } }));
    });

    it('when a download listener is given', async () => {
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }])).extend({ use: [progress] });
        const reports: Progress[] = [];

        const result = await http.send<string>('/x', {}, { onDownloadProgress: (p) => reports.push(p) });

        expect(result).toEqual({ data: 'hello', error: null, response: expect.any(Response) as Response });
        expect(reports).toEqual([{ loaded: 5, total: 5, percent: 100 }]);
    });

    afterEach(() => vi.restoreAllMocks());
});
