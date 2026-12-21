import ky, { HTTPError } from 'ky';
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
    try {
        // Awaiting the request gives the Response; .json() on it reads the body
        const response = await ky.get(`${API}/users`, { searchParams: { limit: 2 } });
        const users = await response.json<User[]>();
        const total = Number(response.headers.get('X-Total-Count'));

        return { names: users.map((user) => user.name), total };
    } catch (error) {
        // An error status: ky throws HTTPError with the response
        if (error instanceof HTTPError) {
            throw new Error(`${error.response.status} ${error.response.statusText}`, { cause: error });
        }

        throw error; // no response: the network, a timeout
    }
}
