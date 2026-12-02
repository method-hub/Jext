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

function load(url: string): Promise<Counter> {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        xhr.open('GET', url);
        xhr.responseType = 'json';

        xhr.onload = () => {
            if (xhr.status < 200 || xhr.status >= 300) {
                reject(new Error(`${xhr.status} ${xhr.statusText}`));

                return;
            }

            resolve(xhr.response as Counter);
        };

        xhr.onerror = () => reject(new Error('Network error'));
        xhr.send();
    });
}

export default async function run(): Promise<number[]> {
    // A new key makes the server count the requests of this run from one
    const key = Math.random().toString(36).slice(2);
    const url = `${API}/counter?key=${key}`;

    const counters = [await cached(url, load), await cached(url, load)];

    return counters.map(({ hits }) => hits);
}
