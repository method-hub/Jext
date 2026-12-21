import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { distinctBy } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('distinctBy should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const users = Array.from({ length: size }, (_item, index) => ({ id: index, age: index % 50 }));

            const lags = await race(`distinctBy age, ${size}`, {
                functions: {
                    jext: () => distinctBy(users, (user) => user.age),
                    lodash: () => lodash.uniqBy(users, (user) => user.age),
                    toolkit: () => toolkit.uniqBy(users, (user) => user.age),
                    remeda: () => remeda.uniqueBy(users, (user) => user.age),
                    ramda: () => ramda.uniqBy((user) => user.age, users),
                },
                wrappers: {
                    jext: () =>
                        ArrayExtensions.of(users)
                            .distinctBy((user) => user.age)
                            .get(),
                    lodash: () =>
                        lodash(users)
                            .uniqBy((user) => user.age)
                            .value(),
                    remeda: () =>
                        remeda.pipe(
                            users,
                            remeda.uniqueBy((user) => user.age)
                        ),
                    ramda: () => ramda.pipe(ramda.uniqBy((user: { id: number; age: number }) => user.age))(users),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
