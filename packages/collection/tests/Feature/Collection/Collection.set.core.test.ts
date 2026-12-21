import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';
import ObjectExtensions from '@Collection/Object/ObjectExtensions';

describe('collection should wrap a set or a map as an object without their plugins', () => {
    it.each([
        ['a set', new Set([1])],
        ['a map', new Map([['a', 1]])],
    ])('when the value is %s', (_name, value) => {
        const result = collection(value);

        expect(result).toBeInstanceOf(ObjectExtensions);
    });
});
