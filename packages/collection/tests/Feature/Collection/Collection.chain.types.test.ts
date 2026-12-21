import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('collection should carry a chain across wrapper types', () => {
    it('when an array becomes an object and an array of entries', () => {
        const value = ['a', 'b'];

        const result = collection<string>(value)
            .toObject()
            .entries()
            .map(([key, item]) => `${key}=${item}`);

        expect(result.get()).toEqual(['0=a', '1=b']);
    });
});
