import { describe, expect, it } from 'vitest';
import HeaderFields from '@Http/Request/HeaderFields';

describe('HeaderFields.apply should remove a header whose value is undefined', () => {
    it('when the target has it under another case', () => {
        const target = new Headers({ Authorization: 'Bearer secret', Accept: 'text/plain' });

        // eslint-disable-next-line no-undefined -- undefined is the input under test
        const result = HeaderFields.apply(target, { authorization: undefined });

        expect([...result]).toEqual([['accept', 'text/plain']]);
    });
});
