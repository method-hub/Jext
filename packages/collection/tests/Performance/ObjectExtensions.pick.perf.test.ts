import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { pick } from '@Collection/Object/extensions';
import ObjectExtensions from '@Collection/Object/ObjectExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('ObjectExtensions.pick should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the object has %i keys',
        async (size) => {
            const object: Record<string, number> = Object.fromEntries(
                Array.from({ length: size }, (_item, index) => [`key${index}`, index])
            );
            const keys = Object.keys(object).filter((_key, index) => index % 2 === 0);

            const lags = await race(`pick half of the keys, ${size}`, {
                functions: {
                    jext: () => pick(object, keys),
                    lodash: () => lodash.pick(object, keys),
                    toolkit: () => toolkit.pick(object, keys),
                    remeda: () => remeda.pick(object, keys),
                    ramda: () => ramda.pick(keys, object),
                },
                wrappers: {
                    jext: () => ObjectExtensions.of(object).pick(keys).get(),
                    lodash: () => lodash(object).pick(keys).value(),
                    remeda: () => remeda.pipe(object, remeda.pick(keys)),
                    ramda: () => ramda.pipe(ramda.pick(keys))(object),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
