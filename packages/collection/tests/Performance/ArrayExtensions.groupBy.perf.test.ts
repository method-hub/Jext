import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { groupBy } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('groupBy should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const users = Array.from({ length: size }, (_item, index) => ({ id: index, age: index % 50 }));

            const lags = await race(
                `groupBy age, ${size}`,
                {
                    functions: {
                        jext: () => groupBy(users, (user) => user.age),
                        lodash: () => lodash.groupBy(users, (user) => user.age),
                        toolkit: () => toolkit.groupBy(users, (user) => user.age),
                        remeda: () => remeda.groupBy(users, (user) => user.age),
                        ramda: () => ramda.groupBy((user: { id: number; age: number }) => String(user.age), users),
                    },
                    wrappers: {
                        jext: () => ArrayExtensions.of(users).groupBy((user) => user.age),
                        lodash: () =>
                            lodash(users)
                                .groupBy((user) => user.age)
                                .value(),
                        remeda: () =>
                            remeda.pipe(
                                users,
                                remeda.groupBy((user) => user.age)
                            ),
                        ramda: () =>
                            ramda.pipe(ramda.groupBy((user: { id: number; age: number }) => String(user.age)))(users),
                    },
                },
                {
                    normalize: (result: unknown): unknown =>
                        result instanceof Map ? Object.fromEntries(result as Map<PropertyKey, unknown>) : result,
                }
            );

            expect(lags).toEqual([]);
        },
        120_000
    );
});
