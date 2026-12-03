import { http } from '@metapraxis/jext-http';
import { queue } from '@metapraxis/jext-http/queue';
import { API } from '../api';

// The core reads JSON and text; the queue plugin adds http.all() and the other groups
const api = http.extend({ use: [queue] });

interface User {
    id: number;
    name: string;
}

export default async function run(): Promise<string[]> {
    const requests = [1, 2, 3, 4].map((id) => api.get<User>(`${API}/users/${id}`));

    // Two in flight at once; the first error cancels the requests still running or waiting
    const { data: users, error } = await api.all(requests, { limit: 2 });

    if (error) {
        throw error;
    }

    return users.map((user) => user.name);
}
