import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { tallyBy } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('tallyBy should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const users = Array.from({ length: size }, (_item, index) => ({ id: index, age: index % 50 }));

            const lags = await race(
                `tallyBy age, ${size}`,
                {
                    functions: {
                        jext: () => tallyBy(users, (user) => user.age),
                        lodash: () => lodash.countBy(users, (user) => user.age),
                        toolkit: () => toolkit.countBy(users, (user) => user.age),
                        remeda: () => remeda.countBy(users, (user) => user.age),
                        ramda: () => ramda.countBy((user: { id: number; age: number }) => user.age, users),
                    },
                    wrappers: {
                        jext: () => ArrayExtensions.of(users).tallyBy((user) => user.age),
                        lodash: () =>
                            lodash(users)
                                .countBy((user) => user.age)
                                .value(),
                        remeda: () =>
                            remeda.pipe(
                                users,
                                remeda.countBy((user) => user.age)
                            ),
                        ramda: () => ramda.pipe(ramda.countBy((user: { id: number; age: number }) => user.age))(users),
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
