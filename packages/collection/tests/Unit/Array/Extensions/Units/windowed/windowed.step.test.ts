import { describe, expect, it } from 'vitest';
import { windowed } from '@Collection/Array/extensions';

describe('windowed should move every window by the step', () => {
    it('when the step is 2', () => {
        const array = [1, 2, 3, 4, 5];

        const result = windowed<number>(array, 2, 2);

        expect(result).toEqual([
            [1, 2],
            [3, 4],
        ]);
    });
});
