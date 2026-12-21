import { describe, expect, it } from 'vitest';
import ObjectExtensions from '@Collection/Object/ObjectExtensions';

describe('ObjectRoot.toMap should return a raw map from the keys to the values', () => {
    it('when the object has keys', () => {
        const sut = ObjectExtensions.of<{ a: number }>({ a: 1 });

        const result = sut.toMap();

        expect(result).toEqual(new Map([['a', 1]]));
    });
});
