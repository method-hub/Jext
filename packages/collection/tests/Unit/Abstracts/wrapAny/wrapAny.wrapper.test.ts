import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import BooleanExtensions from '@Collection/Boolean/BooleanExtensions';
import MapExtensions from '@Collection/Map/MapExtensions';
import NumberExtensions from '@Collection/Number/NumberExtensions';
import ObjectExtensions from '@Collection/Object/ObjectExtensions';
import SetExtensions from '@Collection/Set/SetExtensions';
import StringExtensions from '@Collection/String/StringExtensions';
import wrapAny from '@Collection/Abstracts/wrapAny';

describe('wrapAny should pick the wrapper by the runtime type', () => {
    it.each([
        ['an array', [1], ArrayExtensions],
        ['a string', 'a', StringExtensions],
        ['a number', 1, NumberExtensions],
        ['a boolean', false, BooleanExtensions],
        ['a set', new Set([1]), SetExtensions],
        ['a map', new Map([['a', 1]]), MapExtensions],
        ['a plain object', { a: 1 }, ObjectExtensions],
    ])('when the value is %s', (_name: string, value: unknown, wrapper: abstract new (...args: never[]) => unknown) => {
        const result = wrapAny(value);

        expect(result).toBeInstanceOf(wrapper);
    });
});
