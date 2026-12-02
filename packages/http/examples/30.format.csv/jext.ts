import { http } from '@metapraxis/jext-http';
import { csv } from '@metapraxis/jext-http/csv';
import { API } from '../api';

// The core reads JSON and text; the csv plugin parses CSV
const api = http.extend({ use: [csv] });

export default async function run(): Promise<string[][]> {
    const { data, error } = await api.get<string[][]>(`${API}/report.csv`);

    if (error) {
        throw error;
    }

    return data;
}
