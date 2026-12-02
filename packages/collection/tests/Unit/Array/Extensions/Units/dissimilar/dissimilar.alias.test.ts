import { describe, expect, it } from 'vitest';
import { dissimilar, unique } from '@Collection/Array/extensions';

describe('dissimilar should be the same function as unique', () => {
    it('when it is imported', () => {
        const alias = dissimilar;

        expect(alias).toBe(unique);
    });
});
