import { FetchError, ofetch } from 'ofetch';
import { API } from '../api';

interface User {
    id: number;
    name: string;
    email: string;
    role: string;
}

export default async function run(): Promise<User> {
    try {
        const user = { name: 'Eve Laurent', email: 'eve@example.com', role: 'editor' };

        return await ofetch<User>(`${API}/users`, { method: 'POST', body: user });
    } catch (error) {
        // An error status: ofetch throws FetchError with the response
        if (error instanceof FetchError && error.response) {
            throw new Error(`${error.response.status} ${error.response.statusText}`, { cause: error });
        }

        throw error; // no response: the network, a timeout
    }
}
