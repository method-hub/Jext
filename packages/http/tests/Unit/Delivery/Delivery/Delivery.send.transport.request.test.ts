import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import type { Extension } from '@Http/Contract/Extension';
import Delivery from '@Http/Delivery/Delivery';
import { progress } from '@metapraxis/jext-http/progress';

/** The transport the progress plugin picks for a request. */
const pick = (progress as Extension).transport as NonNullable<Extension['transport']>;

class FakeXhr {
    public static last: FakeXhr | null = null;
    public readonly upload: { onprogress: ((event: ProgressEvent) => void) | null } = { onprogress: null };
    public onprogress: ((event: ProgressEvent) => void) | null = null;
    public onload: (() => void) | null = null;
    public onerror: (() => void) | null = null;
    public onabort: (() => void) | null = null;
    public onloadend: (() => void) | null = null;
    public responseType = '';
    public withCredentials = false;
    public status = 200;
    public statusText = 'OK';
    public response: ArrayBuffer = new TextEncoder().encode('{"id":1}').buffer;
    public opened: string[] = [];
    public headers: string[][] = [];
    public body: unknown = null;
    public aborted = false;

    constructor() {
        FakeXhr.last = this;
    }

    public open(method: string, url: string): void {
        this.opened = [method, url];
    }

    public setRequestHeader(name: string, value: string): void {
        this.headers.push([name, value]);
    }

    public getAllResponseHeaders(): string {
        return 'content-type: application/json\r\nx-id: 7\r\n';
    }

    public abort(): void {
        this.aborted = true;
        this.onabort?.();
        this.onloadend?.();
    }

    public send(body: unknown): void {
        this.body = body;
        queueMicrotask(() => {
            this.onload?.();
            this.onloadend?.();
        });
    }
}

describe('Delivery.send should send a Request object through fetch', () => {
    let original: typeof XMLHttpRequest;
    let fetch: MockInstance;

    beforeEach(() => {
        original = globalThis.XMLHttpRequest;
        globalThis.XMLHttpRequest = FakeXhr as unknown as typeof XMLHttpRequest;
        fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('ok'));
    });

    it('when an upload listener is given with a Request', async () => {
        FakeXhr.last = null;
        const request = new Request('https://api.example.com/upload', { method: 'POST', body: 'x' });
        const options = { onUploadProgress: vi.fn() };

        await Delivery.send({ url: request, init: {} }, {}, pick(request, options));

        expect(fetch).toHaveBeenCalledTimes(1);
        expect(FakeXhr.last).toBeNull();
    });

    afterEach(() => {
        globalThis.XMLHttpRequest = original;
        vi.restoreAllMocks();
    });
});
