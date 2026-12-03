import { describe, expect, it } from 'vitest';
import ObjectExtensions from '@Collection/Object/ObjectExtensions';

describe('Pipeline.result should give the value and no error', () => {
    it('when the chain did not fail', () => {
        const sut = ObjectExtensions.of({ id: 1 });

        const result = sut.result();

        expect(result).toEqual({ data: { id: 1 }, error: null });
    });
});
