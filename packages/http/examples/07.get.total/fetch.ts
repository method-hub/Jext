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
    const response = await fetch(`${API}/users?limit=2`);

    if (!response.ok) {
        throw new Error(`${response.status} ${response.statusText}`);
    }

    const users = (await response.json()) as User[];
    const total = Number(response.headers.get('X-Total-Count'));

    return { names: users.map((user) => user.name), total };
}
