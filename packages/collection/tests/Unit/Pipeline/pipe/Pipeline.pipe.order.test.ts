import { describe, expect, it } from 'vitest';
import StringExtensions from '@Collection/String/StringExtensions';

describe('Pipeline.pipe should run the steps in order', () => {
    it('when every step gets the previous result', () => {
        const sut = StringExtensions.of('a,b');

        const result = sut.pipe(
            (text) => text.split(','),
            (parts) => parts.map((part) => part.toUpperCase()),
            (parts) => parts.join('-')
        );

        expect(result.get()).toEqual('A-B');
    });
});
