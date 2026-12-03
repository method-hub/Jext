import { describe, expect, it } from 'vitest';
import extend from '@Collection/Abstracts/extend';
import type { Plugin } from '@Collection/Abstracts/Plugin';

describe('extend should ask the plugins in the order of installation', () => {
    it('when two plugins take the same value', () => {
        const first: Plugin<string, string> = {
            name: 'first',
            test: (v): v is string => typeof v === 'string',
            wrap: () => 'first',
        };
        const second: Plugin<string, string> = {
            name: 'second',
            test: (v): v is string => typeof v === 'string',
            wrap: () => 'second',
        };
        const sut = extend(() => 'core', [], [first, second]);

        const result = sut('text');

        expect(result).toEqual('first');
    });
});
