import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('collection should wrap a boolean and go on with its methods', () => {
    it('when the value is a boolean', () => {
        const result = collection(true)
            .and(() => false)
            .or(true)
            .not()
            .choose('yes', 'no')
            .capitalize();

        expect(result.get()).toEqual('No');
    });
});
