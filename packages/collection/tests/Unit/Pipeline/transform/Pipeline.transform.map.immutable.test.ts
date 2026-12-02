import { describe, expect, it } from 'vitest';
import MapExtensions from '@Collection/Map/MapExtensions';

describe('Pipeline.transform should keep the original map', () => {
    it('when the callback builds a new map from it', () => {
        const original = new Map([['a', 1]]);
        const sut = MapExtensions.of<string, number>(original);

        sut.transform((map) => new Map(map).set('b', 2));

        expect([...original]).toEqual([['a', 1]]);
    });
});
