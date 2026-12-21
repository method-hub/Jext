import { http } from '@metapraxis/jext-http';
import { ndjson } from '@metapraxis/jext-http/ndjson';
import { API } from '../api';

// The core reads JSON and text; the ndjson plugin parses NDJSON
const api = http.extend({ use: [ndjson] });

interface Activity {
    type: string;
    user: number;
}

export default async function run(): Promise<Activity[]> {
    const { data, error } = await api.get<Activity[]>(`${API}/events.ndjson`);

    if (error) {
        throw error;
    }

    return data;
}
