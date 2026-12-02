import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';

describe('collection should throw the original error at the end of the chain', () => {
    it('when nothing catches it', () => {
        const query = collection('{bad').pipe((text) => JSON.parse(text) as unknown[]);

        const run = (): string => query.toJson();

        expect(run).toThrow(SyntaxError);
    });
});
