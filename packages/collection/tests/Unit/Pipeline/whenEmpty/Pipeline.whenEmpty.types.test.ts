import { describe, expect, it, vi } from 'vitest';
import StringExtensions from '@Collection/String/StringExtensions';
import NumberExtensions from '@Collection/Number/NumberExtensions';
import ObjectExtensions from '@Collection/Object/ObjectExtensions';
import SetExtensions from '@Collection/Set/SetExtensions';
import MapExtensions from '@Collection/Map/MapExtensions';
import BooleanExtensions from '@Collection/Boolean/BooleanExtensions';

describe('Pipeline.whenEmpty should know what empty means for every type', () => {
    it('when the value is empty for its type', () => {
        const step = <W>(self: W): W => self;
        const wrappers = [
            StringExtensions.of(''),
            NumberExtensions.of(Number.NaN),
            ObjectExtensions.of({}),
            SetExtensions.of(new Set()),
            MapExtensions.of(new Map()),
        ];
        const calls = vi.fn(step);

        wrappers.forEach((wrapper) => wrapper.whenEmpty(calls as never));

        expect(calls).toHaveBeenCalledTimes(5);
        expect(BooleanExtensions.of(false).whenEmpty(calls as never)).toBeInstanceOf(BooleanExtensions);
        expect(calls).toHaveBeenCalledTimes(5);
    });
});
