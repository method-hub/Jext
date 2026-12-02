import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import ObjectExtensions from '@Collection/Object/ObjectExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('ObjectPrototype.keys should be no slower than the libraries, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the object has %i keys',
        async (size) => {
            const object: Record<string, number> = Object.fromEntries(
                Array.from({ length: size }, (_item, index) => [`key${index}`, index])
            );

            const lags = await race(`keys, ${size}`, {
                wrappers: {
                    jext: () => ObjectExtensions.of(object).keys().get(),
                    native: () => Object.keys(object),
                    lodash: () => lodash(object).keys().value(),
                    remeda: () => remeda.pipe(object, remeda.keys()),
                    ramda: () => ramda.pipe(ramda.keys)(object),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
