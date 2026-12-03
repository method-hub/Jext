import { describe, expectTypeOf, it } from 'vitest';
import collection from '@metapraxis/jext-collection';
import { map, type MapExtensions } from '@metapraxis/jext-collection/map';
import { set, type SetExtensions } from '@metapraxis/jext-collection/set';

describe('collection.extend should keep the element types of a set and a map', () => {
    it('when a set of numbers and a map of strings to numbers are passed', () => {
        const app = collection.extend({ use: [set, map] });

        const wrappers = [app(new Set([1])), app(new Map([['a', 1]]))] as const;

        expectTypeOf(wrappers).toEqualTypeOf<readonly [SetExtensions<number>, MapExtensions<string, number>]>();
    });
});
