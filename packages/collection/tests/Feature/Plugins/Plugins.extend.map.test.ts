import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';
import { map } from '@metapraxis/jext-collection/map';
import MapExtensions from '@Collection/Map/MapExtensions';

describe('collection.extend should return MapExtensions with the map plugin', () => {
    it('when the value is a map', () => {
        const value = new Map([['a', 1]]);
        const app = collection.extend({ use: [map] });

        const result = app(value);

        expect(result).toBeInstanceOf(MapExtensions);
        expect(result.get()).toBe(value);
    });
});
