import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import { minBy } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('minBy should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const users = Array.from({ length: size }, (_item, index) => ({ id: index, age: index % 50 }));

            const lags = await race(`minBy id, ${size}`, {
                functions: {
                    jext: () => minBy(users, (user) => user.id),
                    lodash: () => lodash.minBy(users, (user) => user.id),
                    toolkit: () => toolkit.minBy(users, (user) => user.id),
                    remeda: () => remeda.firstBy(users, (user) => user.id),
                },
                wrappers: {
                    jext: () => ArrayExtensions.of(users).minBy((user) => user.id),
                    lodash: () => lodash(users).minBy((user) => user.id),
                    remeda: () =>
                        remeda.pipe(
                            users,
                            remeda.firstBy((user) => user.id)
                        ),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
