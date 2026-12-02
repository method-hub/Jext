import { describe, expect, it } from 'vitest';
import Store from '@Http/Delivery/Store';

describe('Store.path should return the URL without its query, fragment and trailing slash', () => {
    it.each([
        ['https://api.example.com/users?page=2', 'https://api.example.com/users'],
        ['https://api.example.com/users/#top', 'https://api.example.com/users'],
        ['/users/42', '/users/42'],
        ['/users//', '/users'],
    ])('when the URL is %s', (url, expected) => {
        const path = Store.path(url);

        expect(path).toBe(expected);
    });
});
