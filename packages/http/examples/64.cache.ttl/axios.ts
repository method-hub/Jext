import axios from 'axios';
import { API } from '../api';

interface Counter {
    hits: number;
}

// The responses by URL with the time they were stored: a second call within a minute gets the stored one
const stored = new Map<string, { time: number; value: Counter }>();

async function cached(url: string, request: (target: string) => Promise<Counter>): Promise<Counter> {
    const entry = stored.get(url);

    if (entry && Date.now() - entry.time < 60_000) {
        return entry.value;
    }

    const value = await request(url);

    stored.set(url, { time: Date.now(), value });

    return value;
}

async function load(url: string): Promise<Counter> {
    const { data } = await axios.get<Counter>(url);

    return data;
}

export default async function run(): Promise<number[]> {
    try {
        // A new key makes the server count the requests of this run from one
        const key = Math.random().toString(36).slice(2);
        const url = `${API}/counter?key=${key}`;

        const counters = [await cached(url, load), await cached(url, load)];

        return counters.map(({ hits }) => hits);
    } catch (error) {
        // An error status: the AxiosError carries the response
        if (axios.isAxiosError(error) && error.response) {
            throw new Error(`${error.response.status} ${error.response.statusText}`, { cause: error });
        }

        throw error; // no response: the network, a timeout
    }
}
