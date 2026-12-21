import { describe, expect, it, vi } from 'vitest';
import Mocker from '@Http/Transport/Mocker';

describe('Mocker.fetch should reject with the reason of the signal and not call the handler', () => {
    it('when the signal is already aborted', async () => {
        const handler = vi.fn(() => 'answer');
        const mocker = new Mocker({ '/users': handler });

        const fetching = mocker.fetch('https://api.example.com/users', { signal: AbortSignal.abort() });

        await expect(fetching).rejects.toHaveProperty('name', 'AbortError');
        expect(handler).not.toHaveBeenCalled();
    });
});
