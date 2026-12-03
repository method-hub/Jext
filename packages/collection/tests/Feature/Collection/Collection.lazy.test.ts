import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('collection should read only as much of a long array as a lazy chain needs', () => {
    it('when the chain ends with take and goes on eagerly', () => {
        const million = Array.from({ length: 1_000_000 }, (_item, index) => index);
        let read = 0;
        const chain = collection(million)
            .lazy()
            .map((n) => {
                read += 1;

                return n * 2;
            })
            .filter((n) => n % 3 === 0)
            .take(3)
            .toArray();

        const result = chain.toString(',');

        expect(result).toEqual('0,6,12');
        expect(read).toEqual(7);
    });
});
