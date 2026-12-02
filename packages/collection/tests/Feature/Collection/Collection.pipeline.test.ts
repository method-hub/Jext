import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('collection should change types along one chain', () => {
    it('when pipe, fork, is and otherwise are combined', () => {
        const orders = [{ price: 10 }, { price: 30 }];

        const result = collection(orders)
            .filter((order) => order.price > 0)
            .otherwise([{ price: 0 }])
            .fork({ count: (list) => list.length, total: (list) => list.reduce((sum, order) => sum + order.price, 0) })
            .is((summary) => summary.total > 20)
            .choose('big', 'small')
            .get();

        expect(result).toEqual('big');
    });
});
