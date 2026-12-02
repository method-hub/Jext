import { describe, expect, it, vi } from 'vitest';
import type { Kernel } from '@Http/Contract/Kernel';
import type { StreamRequest } from '@Http/Contract/StreamRequest';
import Kit from '@Http/Root/Kit';

describe('Kit.open should throw an HttpError that names the sse plugin', () => {
    it('when the sse plugin is not installed', () => {
        const kernel: Kernel = { exchange: vi.fn(), failure: vi.fn() };
        const kit = new Kit([]);

        const open = (): StreamRequest => kit.open(kernel, 'https://api.example.com/events', {});

        expect(open).toThrow('No plugin adds "sse"');
    });
});
