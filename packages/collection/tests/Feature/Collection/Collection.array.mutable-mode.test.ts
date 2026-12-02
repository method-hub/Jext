import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('collection should apply each write in the selected mode', () => {
    it('when mutable mode is switched off', () => {
        const source = [1, 2, 3];
        const base = collection(source);
        const mutable = base.mutable();

        const result = mutable.push(10).push(1, 2, [1, 2, 3]).immutable().push(20);

        expect(source).toEqual([1, 2, 3, 10, 1, 2, 1, 2, 3]);
        expect(result.get()).toEqual([...source, 20]);
        expect(mutable.get()).toBe(source);
    });
});
