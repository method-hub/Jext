import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import { avgBy } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('avgBy should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const users = Array.from({ length: size }, (_item, index) => ({ id: index, age: index % 50 }));

            const lags = await race(`avgBy age, ${size}`, {
                functions: {
                    jext: () => avgBy(users, (user) => user.age),
                    lodash: () => lodash.meanBy(users, (user) => user.age),
                    toolkit: () => toolkit.meanBy(users, (user) => user.age),
                    remeda: () => remeda.meanBy(users, (user) => user.age),
                },
                wrappers: {
                    jext: () => ArrayExtensions.of(users).avgBy((user) => user.age),
                    lodash: () => lodash(users).meanBy((user) => user.age),
                    remeda: () =>
                        remeda.pipe(
                            users,
                            remeda.meanBy((user) => user.age)
                        ),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
