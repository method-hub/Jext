import { describe, expect, it } from 'vitest';
import BooleanExtensions from '@Collection/Boolean/BooleanExtensions';

describe('BooleanRoot.toXML should write one element', () => {
    it('when a tag is given', () => {
        const sut = BooleanExtensions.of(true);

        const result = sut.toXML('active');

        expect(result).toEqual('<active>true</active>');
    });
});
