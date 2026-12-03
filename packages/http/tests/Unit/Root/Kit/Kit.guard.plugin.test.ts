import { describe, expect, it, vi } from 'vitest';
import Kit from '@Http/Root/Kit';
import type { Extension } from '@Http/Contract/Extension';

describe('Kit.guard should hand the URL to the guard of the plugin', () => {
    it('when the same-origin plugin is installed', () => {
        const guard = vi.fn<NonNullable<Extension['guard']>>();
        const kit = new Kit([], [{ name: 'sameOrigin', guard }]);

        kit.guard('https://api.example.com', 'https://api.example.com/users');

        expect(guard).toHaveBeenCalledWith('https://api.example.com', 'https://api.example.com/users');
    });
});
