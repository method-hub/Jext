import { describe, expect, it } from 'vitest';
import ObjectExtensions from '@Collection/Object/ObjectExtensions';

describe('Pipeline.transform should keep the type of the object', () => {
    it('when the callback drops a property the type requires', () => {
        const utils = ObjectExtensions.of<{ name: string; age: number }>({ name: 'Dan', age: 34 });

        // @ts-expect-error transform keeps the type of the value: another shape goes through chain
        const result = utils.transform((object) => ({ name: object.name }));

        expect(result).toBeInstanceOf(ObjectExtensions);
    });
});
