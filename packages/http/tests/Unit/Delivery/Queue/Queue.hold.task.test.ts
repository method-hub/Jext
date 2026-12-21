import { describe, expect, it } from 'vitest';
import Queue from '@Http/Delivery/Queue';

describe('Queue.hold should resolve with what the task resolves with and free its place', () => {
    it('when a group holds back two tasks with a limit of 1', async () => {
        const queue = new Queue();
        const order: string[] = [];
        const task = (name: string) => async (): Promise<string> => {
            order.push(`start ${name}`);
            await new Promise((resolve) => setTimeout(resolve, 5));
            order.push(`end ${name}`);

            return name;
        };

        const results = await Promise.all([
            queue.hold({ limit: 1 }, null, task('a')),
            queue.hold({ limit: 1 }, null, task('b')),
        ]);

        expect(results).toEqual(['a', 'b']);
        expect(order).toEqual(['start a', 'end a', 'start b', 'end b']);
    });
});
