import { http } from '@metapraxis/jext-http';
import { schema } from '@metapraxis/jext-http/schema';
import * as v from 'valibot';
import { API } from '../api';

// The core reads JSON and text; the schema plugin adds .schema()
const api = http.extend({ use: [schema] });

const User = v.object({
    id: v.number(),
    name: v.string(),
    email: v.pipe(v.string(), v.email()),
    role: v.picklist(['admin', 'editor', 'viewer']),
});

export default async function run(): Promise<v.InferOutput<typeof User>> {
    const { data, error } = await api.get(`${API}/users/1`).schema(User);

    if (error) {
        throw error;
    }

    return data;
}
