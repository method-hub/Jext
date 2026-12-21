import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import ObjectExtensions from '@Collection/Object/ObjectExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('ObjectPrototype.entries should be no slower than the libraries, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the object has %i keys',
        async (size) => {
            const object: Record<string, number> = Object.fromEntries(
                Array.from({ length: size }, (_item, index) => [`key${index}`, index])
            );

            const lags = await race(`entries, ${size}`, {
                wrappers: {
                    jext: () => ObjectExtensions.of(object).entries().get(),
                    native: () => Object.entries(object),
                    lodash: () => lodash(object).toPairs().value(),
                    remeda: () => remeda.pipe(object, remeda.entries()),
                    ramda: () => ramda.pipe(ramda.toPairs)(object),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
