import { describe, expect, it } from 'vitest';
import MapExtensions from '@Collection/Map/MapExtensions';

describe('MapRoot[Symbol.iterator] should give the entries', () => {
    it('when the wrapper is spread', () => {
        const sut = MapExtensions.of(new Map([['a', 1]]));

        const result = [...sut];

        expect(result).toEqual([['a', 1]]);
    });
});
