import { describe, expect, it } from 'vitest';
import MapExtensions from '@Collection/Map/MapExtensions';

describe('MapRoot.toJSON should give JSON.stringify the entries as an object', () => {
    it('when the map has entries', () => {
        const sut = MapExtensions.of(new Map([['a', 1]]));

        const result = JSON.stringify(sut);

        expect(result).toEqual('{"a":1}');
    });
});
