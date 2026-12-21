import { describe, expectTypeOf, it } from 'vitest';
import { http, type HttpError, type Result } from '@metapraxis/jext-http';
import { queue } from '@metapraxis/jext-http/queue';

describe('Http.extend should type the groups of the queue plugin by their requests', () => {
    it('when all, allSettled, any and race get an array and an object', () => {
        const api = http.extend({ use: [queue] });
        const user = api.get<{ id: number }, { message: string }>('/users/1');
        const posts = api.get<string[]>('/posts');

        expectTypeOf<Awaited<ReturnType<typeof api.all<[typeof user, typeof posts]>>>>().toEqualTypeOf<
            | { data: [{ id: number }, string[]]; error: null }
            | { data: null; error: HttpError<{ message: string }> | HttpError<unknown> }
        >();
        expectTypeOf<Awaited<ReturnType<typeof api.allSettled<{ user: typeof user }>>>>().toEqualTypeOf<{
            user: Result<{ id: number }, { message: string }>;
        }>();
        expectTypeOf<Awaited<ReturnType<typeof api.race<[typeof posts]>>>>().toEqualTypeOf<Result<string[]>>();
        expectTypeOf(api).toHaveProperty('all').toBeCallableWith([user, posts], { limit: 2 });
        expectTypeOf(api).toHaveProperty('allSettled').toBeCallableWith({ user, posts });
        expectTypeOf(http).not.toHaveProperty('all');
    });
});
