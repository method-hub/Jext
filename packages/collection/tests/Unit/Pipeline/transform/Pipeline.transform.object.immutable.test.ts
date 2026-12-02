import { describe, expect, it } from 'vitest';
import ObjectExtensions from '@Collection/Object/ObjectExtensions';

describe('Pipeline.transform should keep the original object', () => {
    it('when the callback builds a new object from it', () => {
        const original = { name: 'Dan' };
        const utils = ObjectExtensions.of<{ name: string }>(original);

        utils.transform((object) => ({ ...object, name: 'Ann' }));

        expect(original).toEqual({ name: 'Dan' });
    });
});
