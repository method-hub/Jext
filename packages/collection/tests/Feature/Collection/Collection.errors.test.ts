import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('collection should carry an error along the chain until catch', () => {
    it('when a step throws in the middle', () => {
        const query = collection(['1', 'x', '3'])
            .map((text) => {
                const value = Number(text);

                if (Number.isNaN(value)) {
                    throw new SyntaxError(`not a number: ${text}`);
                }

                return value;
            })
            .filter((n) => n > 1)
            .catch(() => [0]);

        const result = query.toString(',');

        expect(result).toEqual('0');
    });
});
