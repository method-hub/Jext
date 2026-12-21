import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { keyBy } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('keyBy should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const users = Array.from({ length: size }, (_item, index) => ({ id: index, age: index % 50 }));

            const lags = await race(
                `keyBy id, ${size}`,
                {
                    functions: {
                        jext: () => keyBy(users, 'id'),
                        lodash: () => lodash.keyBy(users, 'id'),
                        toolkit: () => toolkit.keyBy(users, (user) => user.id),
                        remeda: () => remeda.indexBy(users, (user) => user.id),
                        ramda: () => ramda.indexBy((user: { id: number; age: number }) => String(user.id), users),
                    },
                    wrappers: {
                        jext: () => ArrayExtensions.of(users).keyBy('id'),
                        lodash: () => lodash(users).keyBy('id').value(),
                        remeda: () =>
                            remeda.pipe(
                                users,
                                remeda.indexBy((user) => user.id)
                            ),
                        ramda: () =>
                            ramda.pipe(ramda.indexBy((user: { id: number; age: number }) => String(user.id)))(users),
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
