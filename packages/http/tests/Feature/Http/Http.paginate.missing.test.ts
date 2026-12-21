import { describe, expect, it } from 'vitest';
import { http } from '@metapraxis/jext-http';

describe('http should name the paginate plugin', () => {
    it('when paginate is called without the plugin, as JavaScript can call it', () => {
        const request = http.get('https://api.example.com/users') as unknown as { paginate: () => unknown };

        const walk = (): unknown => request.paginate();

        expect(walk).toThrow('No plugin adds "paginate"');
    });
});
