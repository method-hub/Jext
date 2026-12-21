import ky, { HTTPError } from 'ky';
import { API } from '../api';

interface User {
    id: number;
    name: string;
    email: string;
    role: string;
}

export default async function run(): Promise<User[]> {
    try {
        return await ky.get(`${API}/users`, { searchParams: { role: 'admin', limit: 10 } }).json<User[]>();
    } catch (error) {
        // An error status: ky throws HTTPError with the response
        if (error instanceof HTTPError) {
            throw new Error(`${error.response.status} ${error.response.statusText}`, { cause: error });
        }

        throw error; // no response: the network, a timeout
    }
}
