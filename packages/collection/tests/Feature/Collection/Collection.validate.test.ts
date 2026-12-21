import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';
import type { StandardSchema } from '@Collection/Abstracts/StandardSchema';

interface User {
    id: number;
    name: string;
}

const UserSchema: StandardSchema<unknown, User> = {
    '~standard': {
        version: 1,
        vendor: 'test',
        validate: (value: unknown) => {
            const user = value as Partial<User> | null;
            const valid = typeof user?.id === 'number' && typeof user.name === 'string';

            return valid ? { value: user as User } : { issues: [{ message: 'Expected a user', path: ['user'] }] };
        },
    },
};

describe('collection should check parsed JSON against a schema and report what is wrong', () => {
    it.each([
        ['{"id":1,"name":"Ann","password":"x"}', { data: { id: 1, name: 'Ann' }, error: null }],
        ['{"id":"1"}', { data: null, error: 'user: Expected a user' }],
        ['{bad', { data: null, error: 'SyntaxError' }],
    ])('when the text is %s', (text, expected) => {
        const chain = collection(text)
            .pipe((raw) => JSON.parse(raw) as object)
            .validate(UserSchema)
            .pick(['id', 'name']);

        const { data, error } = chain.result();

        expect({
            data,
            error: error && (error instanceof SyntaxError ? error.name : (error as Error).message),
        }).toEqual(expected);
    });
});
