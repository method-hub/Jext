import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { pluck } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('pluck should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const users = Array.from({ length: size }, (_item, index) => ({ id: index, age: index % 50 }));

            const lags = await race(`pluck 'id', ${size}`, {
                functions: {
                    jext: () => pluck(users, 'id'),
                    lodash: () => lodash.map(users, 'id'),
                    remeda: () => remeda.map(users, remeda.prop('id')),
                    ramda: () => ramda.pluck('id', users),
                },
                wrappers: {
                    jext: () => ArrayExtensions.of(users).pluck('id').get(),
                    lodash: () => lodash(users).map('id').value(),
                    remeda: () => remeda.pipe(users, remeda.map(remeda.prop('id'))),
                    ramda: () => ramda.pipe(ramda.pluck('id'))(users),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
