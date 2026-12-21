import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';
import { set } from '@metapraxis/jext-collection/set';
import SetExtensions from '@Collection/Set/SetExtensions';

describe('collection.extend should return SetExtensions with the set plugin', () => {
    it('when the value is a set', () => {
        const value = new Set([1]);
        const app = collection.extend({ use: [set] });

        const result = app(value);

        expect(result).toBeInstanceOf(SetExtensions);
        expect(result.get()).toBe(value);
    });
});
