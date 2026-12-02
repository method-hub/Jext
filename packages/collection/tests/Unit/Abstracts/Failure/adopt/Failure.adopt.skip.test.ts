import { describe, expect, it } from 'vitest';
import Failure from '@Collection/Abstracts/Failure';

describe('Failure.adopt should skip the methods of an adopted wrapper', () => {
    it('when a failed chain calls a method only the adopted class has', () => {
        class Plain {
            /**
             * @summary A method no core wrapper has.
             * @returns Nothing in a failed chain.
             */
            public onlyHereSkip(): Plain {
                return this;
            }
        }

        Failure.adopt(Plain, []);
        const sut = new Failure(new RangeError('broken')) as unknown as Plain;

        const result = sut.onlyHereSkip();

        expect(result).toBe(sut);
    });
});
