import { describe, expect, it } from 'vitest';
import HttpError from '@Http/Error/HttpError';

describe('HttpError.toJSON should give the name, message, status, URL and data', () => {
    it('when the error has a response', () => {
        const response = Response.json({ message: 'User not found' }, { status: 404, statusText: 'Not Found' });

        Object.defineProperty(response, 'url', { value: 'https://api.example.com/users/42' });
        const error = new HttpError<{ message: string }>('404 Not Found', {
            status: 404,
            response,
            data: { message: 'User not found' },
            cause: new Error('hidden'),
        });

        const json = JSON.stringify(error);

        expect(JSON.parse(json)).toEqual({
            name: 'HttpError',
            message: '404 Not Found',
            status: 404,
            url: 'https://api.example.com/users/42',
            data: { message: 'User not found' },
        });
    });
});
