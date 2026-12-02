import { describe, expect, it } from 'vitest';
import wrapAny from '@Collection/Abstracts/wrapAny';

describe('wrapAny should return undefined', () => {
    it.each([
        ['a function', (): void => {}],
        ['null', null],
        ['a bigint', 1n],
    ])('when the value is %s', (_name: string, value: unknown) => {
        const result = wrapAny(value);

        expect(result).toBeUndefined();
    });
});
