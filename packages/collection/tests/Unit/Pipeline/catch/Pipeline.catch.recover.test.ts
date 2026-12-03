import { describe, expect, it } from 'vitest';
import StringExtensions from '@Collection/String/StringExtensions';

describe('Pipeline.catch should go on with the value of the handler', () => {
    it('when a callback of map threw', () => {
        const sut = StringExtensions.of('1,x');
        const parse = (text: string): number => {
            const value = Number(text);

            if (Number.isNaN(value)) {
                throw new SyntaxError(`not a number: ${text}`);
            }

            return value;
        };

        const result = sut
            .split(',')
            .map(parse)
            .catch(() => [0])
            .map((n) => n + 1);

        expect(result.get()).toEqual([1]);
    });
});
