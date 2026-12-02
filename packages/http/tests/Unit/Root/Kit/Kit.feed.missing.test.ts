import { describe, expect, it, vi } from 'vitest';
import type { Kernel } from '@Http/Contract/Kernel';
import type { NdjsonRequest } from '@Http/Contract/StreamRequest';
import Kit from '@Http/Root/Kit';

describe('Kit.feed should throw an HttpError that names the ndjson plugin', () => {
    it('when the ndjson plugin is not installed', () => {
        const kernel: Kernel = { exchange: vi.fn(), failure: vi.fn() };
        const kit = new Kit([]);

        const feed = (): NdjsonRequest => kit.feed(kernel, 'https://api.example.com/logs', {});

        expect(feed).toThrow('No plugin adds "ndjson"');
    });
});
