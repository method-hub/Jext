import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import FluentRequest from '@Http/Request/FluentRequest';
import type { Decoding } from '@Http/Contract/Decoding';
import type { Result } from '@Http/Contract/Result';
import type { Sender } from '@Http/Contract/Sender';
import type { HttpRequest } from '@Http/Contract/HttpRequest';

describe('FluentRequest.errorAs should change the type of the error data', () => {
    let send: Mock<(...args: [string, RequestInit, Decoding]) => Promise<Result<unknown>>>;
    let request: FluentRequest<{ id: number }, { code: string }>;

    beforeEach(() => {
        send = vi
            .fn<(...args: [string, RequestInit, Decoding]) => Promise<Result<unknown>>>()
            .mockResolvedValue({ data: null, error: null, response: new Response() });
        request = new FluentRequest<{ id: number }, { code: string }>({ send } as unknown as Sender, {
            method: 'GET',
            url: 'https://api.example.com/users',
            options: {},
        });
    });

    it('when a format with a fixed type is chosen', () => {
        const text: HttpRequest<{ id: number }, string> = request.errorAs('text');
        const json: HttpRequest<{ id: number }, { code: string }> = request.errorAs('json');
        // @ts-expect-error: text decodes to a string, not to the error type given to the request
        const wrong: HttpRequest<{ id: number }, { code: string }> = request.errorAs('text');
        // @ts-expect-error: a format is named by a string
        const unknown = request.errorAs(42);

        expect([text, json, wrong, unknown]).toHaveLength(4);
    });
});
