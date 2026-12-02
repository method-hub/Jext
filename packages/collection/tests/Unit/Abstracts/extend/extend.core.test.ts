import { describe, expect, it } from 'vitest';
import extend from '@Collection/Abstracts/extend';
import type { Plugin } from '@Collection/Abstracts/Plugin';

describe('extend should hand the value to the core', () => {
    it('when no plugin takes it', () => {
        const strings: Plugin<string, string> = {
            name: 'strings',
            test: (v): v is string => typeof v === 'string',
            wrap: () => 'plugin',
        };
        const sut = extend((value) => ['core', value], [], [strings]);

        const result = sut(1);

        expect(result).toEqual(['core', 1]);
    });
});
