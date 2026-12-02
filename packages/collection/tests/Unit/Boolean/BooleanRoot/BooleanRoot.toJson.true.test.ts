import { describe, expect, it } from 'vitest';
import BooleanExtensions from '@Collection/Boolean/BooleanExtensions';

describe('BooleanRoot.toJson should serialize the boolean', () => {
    it('when the value is true', () => {
        const sut = BooleanExtensions.of(true);

        const result = sut.toJson();

        expect(result).toEqual('true');
    });
});
