import { describe, expect, it } from 'vitest';
import Kit from '@Http/Root/Kit';

describe('Kit.part should throw an HttpError that names the feature', () => {
    it.each([
        ['authorize', 'auth'],
        ['paginate', 'paginate'],
    ] as const)('when no installed plugin adds %s', (key, feature) => {
        const kit = new Kit([]);

        const part = (): unknown => kit.part(key, feature);

        expect(part).toThrow(`No plugin adds "${feature}"`);
    });
});
