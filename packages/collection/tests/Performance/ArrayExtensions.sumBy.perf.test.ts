import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import { sumBy } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('sumBy should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const users = Array.from({ length: size }, (_item, index) => ({ id: index, age: index % 50 }));

            const lags = await race(`sumBy age, ${size}`, {
                functions: {
                    jext: () => sumBy(users, (user) => user.age),
                    lodash: () => lodash.sumBy(users, (user) => user.age),
                    toolkit: () => toolkit.sumBy(users, (user) => user.age),
                    remeda: () => remeda.sumBy(users, (user) => user.age),
                },
                wrappers: {
                    jext: () => ArrayExtensions.of(users).sumBy((user) => user.age),
                    lodash: () => lodash(users).sumBy((user) => user.age),
                    remeda: () =>
                        remeda.pipe(
                            users,
                            remeda.sumBy((user) => user.age)
                        ),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
