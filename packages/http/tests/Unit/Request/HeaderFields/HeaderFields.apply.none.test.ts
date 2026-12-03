import { describe, expect, it } from 'vitest';
import HeaderFields from '@Http/Request/HeaderFields';

describe('HeaderFields.apply should leave the target as it was', () => {
    it('when there are no headers', () => {
        const target = new Headers({ Accept: 'text/plain' });

        // eslint-disable-next-line no-undefined -- undefined is the input under test
        const result = HeaderFields.apply(target, undefined);

        expect([...result]).toEqual([['accept', 'text/plain']]);
    });
});
