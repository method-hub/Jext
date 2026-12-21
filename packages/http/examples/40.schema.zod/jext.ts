import { http } from '@metapraxis/jext-http';
import { schema } from '@metapraxis/jext-http/schema';
import { z } from 'zod';
import { API } from '../api';

// The core reads JSON and text; the schema plugin adds .schema()
const api = http.extend({ use: [schema] });

const User = z.object({
    id: z.number(),
    name: z.string(),
    email: z.email(),
    role: z.enum(['admin', 'editor', 'viewer']),
});

export default async function run(): Promise<z.infer<typeof User>> {
    const { data, error } = await api.get(`${API}/users/1`).schema(User);

    if (error) {
        throw error;
    }

    return data;
}
