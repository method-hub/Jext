// @vitest-environment jsdom-with-fetch

import { describe, expect, it } from 'vitest';
import Store from '@Http/Delivery/Store';

describe('Store.path should give a relative URL and the absolute URL of the same resource one path', () => {
    it('when it runs in a page', () => {
        const relative = Store.path('/users?page=2');

        const absolute = Store.path(`${location.origin}/users/`);

        expect(relative).toBe(absolute);
    });
});
