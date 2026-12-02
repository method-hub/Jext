import { describe, expect, it } from 'vitest';
import Failure from '@Collection/Abstracts/Failure';

describe('Failure.adopt should throw the error on a terminal method of an adopted wrapper', () => {
    it('when a failed chain calls a method named as terminal', () => {
        class Plain {
            /**
             * @summary A method no core wrapper has.
             * @returns A raw number.
             */
            public onlyHereSize(): number {
                return 1;
            }
        }

        Failure.adopt(Plain, ['onlyHereSize']);
        const sut = new Failure(new RangeError('broken')) as unknown as Plain;

        const read = (): number => sut.onlyHereSize();

        expect(read).toThrow(RangeError);
    });
});
