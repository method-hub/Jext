import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import BooleanExtensions from '@Collection/Boolean/BooleanExtensions';
import NumberExtensions from '@Collection/Number/NumberExtensions';
import ObjectExtensions from '@Collection/Object/ObjectExtensions';
import StringExtensions from '@Collection/String/StringExtensions';
import wrapAny from '@Collection/Abstracts/wrapAny';

describe('wrapAny should pick the wrapper by the runtime type', () => {
    it.each([
        ['an array', [1], ArrayExtensions],
        ['a string', 'a', StringExtensions],
        ['a number', 1, NumberExtensions],
        ['a boolean', false, BooleanExtensions],
        ['a set, a plugin type', new Set([1]), ObjectExtensions],
        ['a plain object', { a: 1 }, ObjectExtensions],
    ])('when the value is %s', (_name: string, value: unknown, wrapper: abstract new (...args: never[]) => unknown) => {
        const result = wrapAny(value);

        expect(result).toBeInstanceOf(wrapper);
    });
});
