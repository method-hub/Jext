import axios from 'axios';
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
        const { data, headers } = await axios.get<User[]>(`${API}/users`, { params: { limit: 2 } });
        // axios lowercases the names of the headers
        const total = Number(headers['x-total-count']);

        return { names: data.map((user) => user.name), total };
    } catch (error) {
        // An error status: the AxiosError carries the response
        if (axios.isAxiosError(error) && error.response) {
            throw new Error(`${error.response.status} ${error.response.statusText}`, { cause: error });
        }

        throw error; // no response: the network, a timeout
    }
}
