import { describe, expect, it } from 'vitest';
import HttpError from '@Http/Error/HttpError';

describe('HttpError.toJSON should give null for the URL and the data', () => {
    it('when no response arrived', () => {
        const error = new HttpError('The request got no response', {
            status: 0,
            response: null,
            data: null,
            cause: new TypeError('fetch failed'),
        });

        const json = error.toJSON();

        expect(json).toEqual({
            name: 'HttpError',
            message: 'The request got no response',
            status: 0,
            url: null,
            data: null,
        });
    });
});
