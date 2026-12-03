import { describe, expect, it, vi } from 'vitest';
import extend from '@Collection/Abstracts/extend';
import type { Plugin } from '@Collection/Abstracts/Plugin';

describe('extend should not call wrap of a plugin', () => {
    it('when its test rejects the value', () => {
        const wrap = vi.fn((): string => 'plugin');
        const strings: Plugin<string, string> = {
            name: 'strings',
            test: (v): v is string => typeof v === 'string',
            wrap,
        };
        const sut = extend(() => 'core', [], [strings]);

        sut(1);

        expect(wrap).not.toHaveBeenCalled();
    });
});
