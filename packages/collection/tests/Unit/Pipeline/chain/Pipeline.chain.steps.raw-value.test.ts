import { describe, expect, it } from 'vitest';
import NumberExtensions from '@Collection/Number/NumberExtensions';

describe('Pipeline.chain should return a raw value', () => {
    it('when the last step ends the chain', () => {
        const utils = NumberExtensions.of(150);

        const result = utils.chain(
            (self) => self.clamp(0, 100),
            (self) => self.get()
        );

        expect(result).toEqual(100);
    });
});
