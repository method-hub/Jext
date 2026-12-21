import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { equal } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('equal should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const users = Array.from({ length: size }, (_item, index) => ({ id: index, age: index % 50 }));
            const copy = users.map((user) => ({ ...user }));

            const lags = await race(`equal copies of objects, ${size}`, {
                functions: {
                    jext: () => equal(users, copy),
                    lodash: () => lodash.isEqual(users, copy),
                    toolkit: () => toolkit.isEqual(users, copy),
                    remeda: () => remeda.isDeepEqual(users, copy),
                    ramda: () => ramda.equals(users, copy),
                },
                wrappers: {
                    jext: () => ArrayExtensions.of(users).equal(copy),
                    lodash: () => lodash(users).isEqual(copy),
                    remeda: () => remeda.pipe(users, remeda.isDeepEqual(copy)),
                    ramda: () => ramda.pipe(ramda.equals(copy))(users),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
