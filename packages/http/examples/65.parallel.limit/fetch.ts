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

async function load(id: number, signal: AbortSignal): Promise<User> {
    const response = await fetch(`${API}/users/${id}`, { signal });

    if (!response.ok) {
        throw new Error(`${response.status} ${response.statusText}`);
    }

    return (await response.json()) as User;
}

export default async function run(): Promise<string[]> {
    const users = await limited(
        [1, 2, 3, 4].map((id) => (signal: AbortSignal) => load(id, signal)),
        2
    );

    return users.map((user) => user.name);
}
