import { http, ValidationError } from '@metapraxis/jext-http';
import { schema } from '@metapraxis/jext-http/schema';
import { z } from 'zod';
import { API } from '../api';

// The core reads JSON and text; the schema plugin adds .schema()
const api = http.extend({ use: [schema] });

// The server sends no age, so the data does not match
const User = z.object({ id: z.number(), name: z.string(), age: z.number() });

export default async function run(): Promise<string[]> {
    const { error } = await api.get(`${API}/users/1`).schema(User);

    if (error instanceof ValidationError) {
        return error.issues.map((issue) => issue.message);
    }

    if (error) {
        throw error;
    }

    return [];
}
