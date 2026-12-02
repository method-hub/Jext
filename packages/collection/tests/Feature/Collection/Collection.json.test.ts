import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('collection should serialize a wrapper inside JSON', () => {
    it('when wrappers are values of an object', () => {
        const body = { tags: collection(new Set(['a'])), meta: collection(new Map([['v', 1]])), ids: collection([1]) };

        const result = JSON.stringify(body);

        expect(result).toEqual('{"tags":["a"],"meta":{"v":1},"ids":[1]}');
    });
});
