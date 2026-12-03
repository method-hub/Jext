import { describe, expect, it } from 'vitest';
import BooleanExtensions from '@Collection/Boolean/BooleanExtensions';

describe('BooleanRoot.toXML should throw TypeError', () => {
    it('when the tag is not a valid XML name', () => {
        const sut = BooleanExtensions.of(true);

        const run = (): string => sut.toXML('1 bad');

        expect(run).toThrow(TypeError);
    });
});
