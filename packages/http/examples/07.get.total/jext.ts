import { http } from '@metapraxis/jext-http';
import { API } from '../api';

interface User {
    id: number;
    name: string;
    email: string;
    role: string;
}

interface Page {
    names: string[];
    total: number;
}

export default async function run(): Promise<Page> {
    const { data, error, response } = await http.get<User[]>(`${API}/users`).query({ limit: 2 });

    if (error) {
        throw error;
    }

    const total = Number(response.headers.get('X-Total-Count'));

    return { names: data.map((user) => user.name), total };
}
