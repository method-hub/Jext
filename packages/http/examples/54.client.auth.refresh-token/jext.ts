import { http } from '@metapraxis/jext-http';
import { auth } from '@metapraxis/jext-http/auth';
import { API } from '../api';

interface User {
    id: number;
    name: string;
}

// The token kept from an earlier session; the server no longer accepts it
let token = 'expired-token';

async function refresh(): Promise<void> {
    const { data, error } = await http
        .post<{ token: string }>(`${API}/login`)
        .body(new URLSearchParams({ username: 'alice', password: 'wonderland' }));

    if (error) {
        throw error;
    }

    ({ token } = data);
}

// The auth plugin signs every request and, on a 401, calls refresh() once and repeats the request
const api = http.extend({ baseUrl: API, use: [auth], auth: { token: () => token, refresh } });

export default async function run(): Promise<string> {
    token = 'expired-token';
    const { data, error } = await api.get<User>('/me');

    if (error) {
        throw error;
    }

    return data.name;
}
