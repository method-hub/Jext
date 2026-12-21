import { describe, expect, it } from 'vitest';
import { windowed } from '@Collection/Array/extensions/windowed';

describe('windowed should reject a step that cannot advance the window', () => {
    it('when the step is zero', () => {
        const source = [1, 2];

        expect(() => windowed(source, 1, 0)).toThrow(RangeError);
    });
});
