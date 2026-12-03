import { describe, expect, it } from 'vitest';
import Kit from '@Http/Root/Kit';

describe('Kit.guard should throw an HttpError that names the same-origin plugin', () => {
    it('when the same-origin plugin is not installed', () => {
        const kit = new Kit([]);

        const guard = (): void => kit.guard('https://api.example.com', 'https://evil.example.com/users');

        expect(guard).toThrow('No plugin adds "sameOrigin"');
    });
});
