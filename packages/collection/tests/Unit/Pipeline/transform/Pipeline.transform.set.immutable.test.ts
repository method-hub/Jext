import { describe, expect, it } from 'vitest';
import SetExtensions from '@Collection/Set/SetExtensions';

describe('Pipeline.transform should keep the original set', () => {
    it('when the callback builds a new set from it', () => {
        const original = new Set([1]);
        const sut = SetExtensions.of<number>(original);

        sut.transform((set) => new Set(set).add(2));

        expect([...original]).toEqual([1]);
    });
});
