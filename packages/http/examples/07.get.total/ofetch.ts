import { FetchError, ofetch } from 'ofetch';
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
        // ofetch() gives only the body; ofetch.raw() gives the response with the body in _data
        const response = await ofetch.raw<User[]>(`${API}/users`, { query: { limit: 2 } });
        const users = response._data ?? [];
        const total = Number(response.headers.get('X-Total-Count'));

        return { names: users.map((user) => user.name), total };
    } catch (error) {
        // An error status: ofetch throws FetchError with the response
        if (error instanceof FetchError && error.response) {
            throw new Error(`${error.response.status} ${error.response.statusText}`, { cause: error });
        }

        throw error; // no response: the network, a timeout
    }
}
