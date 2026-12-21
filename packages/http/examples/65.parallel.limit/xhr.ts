import { API } from '../api';

interface User {
    id: number;
    name: string;
}

// Runs the tasks with no more than `limit` at once; the first error cancels the rest through the signal
async function limited<T>(tasks: Array<(signal: AbortSignal) => Promise<T>>, limit: number): Promise<T[]> {
    const controller = new AbortController();
    const results: T[] = [];
    let next = 0;
    const worker = async (): Promise<void> => {
        while (next < tasks.length) {
            const index = next;

            next += 1;
            results[index] = await tasks[index](controller.signal);
        }
    };

    try {
        await Promise.all(Array.from({ length: limit }, worker));
    } catch (error) {
        controller.abort();
        throw error;
    }

    return results;
}

function load(id: number, signal: AbortSignal): Promise<User> {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        xhr.open('GET', `${API}/users/${id}`);
        xhr.responseType = 'json';
        signal.addEventListener('abort', () => xhr.abort());

        xhr.onload = () => {
            if (xhr.status < 200 || xhr.status >= 300) {
                reject(new Error(`${xhr.status} ${xhr.statusText}`));

                return;
            }

            resolve(xhr.response as User);
        };

        xhr.onerror = () => reject(new Error('Network error'));
        xhr.onabort = () => reject(new Error('Aborted'));
        xhr.send();
    });
}

export default async function run(): Promise<string[]> {
    const users = await limited(
        [1, 2, 3, 4].map((id) => (signal: AbortSignal) => load(id, signal)),
        2
    );

    return users.map((user) => user.name);
}
