import { describe, expect, it } from 'vitest';
import MapExtensions from '@Collection/Map/MapExtensions';

describe('MapExtensions.mapValues should fail the chain with the callback error', () => {
    it('when the callback throws', () => {
        const sut = MapExtensions.of(new Map([['a', 1]]));

        const result = sut.mapValues((): number => {
            throw new RangeError('broken');
        });

        expect(() => result.get()).toThrow(RangeError);
    });
});
