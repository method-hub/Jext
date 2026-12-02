import { describe, expect, it } from 'vitest';
import ObjectExtensions from '@Collection/Object/ObjectExtensions';

describe('ObjectRoot[Symbol.iterator] should give the own key and value pairs', () => {
    it('when the wrapper is spread', () => {
        const sut = ObjectExtensions.of({ a: 1, b: 2 });

        const result = [...sut];

        expect(result).toEqual([
            ['a', 1],
            ['b', 2],
        ]);
    });
});
