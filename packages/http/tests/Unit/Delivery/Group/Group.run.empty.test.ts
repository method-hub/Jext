import { describe, expect, it } from 'vitest';
import Group from '@Http/Delivery/Group';

describe('Group.run should end at once', () => {
    it.each([
        ['all', { data: [], error: null }],
        ['allSettled', []],
    ] as const)('when %s gets no requests', async (mode, expected) => {
        const result = await Group.run(mode, []);

        expect(result).toEqual(expected);
    });

    it.each(['any', 'race'] as const)('when %s gets no requests', async (mode) => {
        const result = await Group.run(mode, []);

        expect(result).toHaveProperty('error.message', 'No request of the group succeeded');
    });
});
