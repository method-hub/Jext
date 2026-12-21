import { http } from '@metapraxis/jext-http';
import { cache } from '@metapraxis/jext-http/cache';
import { API } from '../api';

// The core reads JSON and text; the cache plugin keeps responses in memory
const api = http.extend({ use: [cache], cache: { ttl: 60_000 } });

interface Counter {
    hits: number;
}

async function load(key: string): Promise<number> {
    const { data, error } = await api.get<Counter>(`${API}/counter`).query({ key });

    if (error) {
        throw error;
    }

    return data.hits;
}

export default async function run(): Promise<number[]> {
    // A new key makes the server count the requests of this run from one
    const key = Math.random().toString(36).slice(2);

    // The second request is answered from memory: the response is younger than a minute
    return [await load(key), await load(key)];
}
