import { describe, expect, it } from 'vitest';
import extend from '@Collection/Abstracts/extend';
import type { Plugin } from '@Collection/Abstracts/Plugin';

describe('extend should install a plugin name once', () => {
    it('when a second plugin has the name of an installed one', () => {
        const first: Plugin<string, string> = {
            name: 'same',
            test: (v): v is string => typeof v === 'string',
            wrap: () => 'first',
        };
        const second: Plugin<string, string> = {
            name: 'same',
            test: (v): v is string => typeof v === 'string',
            wrap: () => 'second',
        };
        const sut = extend(() => 'core', [first], []).extend({ use: [second] });

        const result = sut('text');

        expect(result).toEqual('first');
    });
});
