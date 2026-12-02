import { describe, expect, it } from 'vitest';
import Kit from '@Http/Root/Kit';

describe('Kit.share should return null', () => {
    it('when the dedupe plugin is not installed', () => {
        const kit = new Kit([]);

        const sharing = kit.share();

        expect(sharing).toBeNull();
    });
});
