import { describe, expect, it } from 'vitest';
import ObjectExtensions from '@Collection/Object/ObjectExtensions';

describe('Pipeline.transform should return a new ObjectExtensions with the result', () => {
    it('when the callback changes a property', () => {
        const utils = ObjectExtensions.of<{ name: string; age: number }>({ name: 'Dan', age: 25 });

        const result = utils.transform((object) => ({ ...object, name: object.name.toUpperCase() }));

        expect(result.get()).toEqual({ name: 'DAN', age: 25 });
        expect(result).toBeInstanceOf(ObjectExtensions);
    });
});
