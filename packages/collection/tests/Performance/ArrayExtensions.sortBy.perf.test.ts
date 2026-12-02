import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { sortBy } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('sortBy should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const users = Array.from({ length: size }, (_item, index) => ({ id: index, age: index % 50 }));

            const lags = await race(`sortBy age, ${size}`, {
                functions: {
                    jext: () => sortBy(users, (user) => user.age),
                    lodash: () => lodash.sortBy(users, (user) => user.age),
                    toolkit: () => toolkit.sortBy(users, [(user) => user.age]),
                    remeda: () => remeda.sortBy(users, (user) => user.age),
                    ramda: () => ramda.sortBy((user: { id: number; age: number }) => user.age, users),
                },
                wrappers: {
                    jext: () =>
                        ArrayExtensions.of(users)
                            .sortBy((user) => user.age)
                            .get(),
                    lodash: () =>
                        lodash(users)
                            .sortBy((user) => user.age)
                            .value(),
                    remeda: () =>
                        remeda.pipe(
                            users,
                            remeda.sortBy((user) => user.age)
                        ),
                    ramda: () => ramda.pipe(ramda.sortBy((user: { id: number; age: number }) => user.age))(users),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
