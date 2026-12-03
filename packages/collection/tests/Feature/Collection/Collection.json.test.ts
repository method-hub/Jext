import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';
import { map } from '@metapraxis/jext-collection/map';
import { set } from '@metapraxis/jext-collection/set';

describe('collection should serialize a wrapper inside JSON', () => {
    it('when wrappers are values of an object', () => {
        const app = collection.extend({ use: [set, map] });
        const body = { tags: app(new Set(['a'])), meta: app(new Map([['v', 1]])), ids: app([1]) };

        const result = JSON.stringify(body);

        expect(result).toEqual('{"tags":["a"],"meta":{"v":1},"ids":[1]}');
    });
});
