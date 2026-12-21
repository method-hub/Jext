/**
 * @summary What a handler of the mock plugin gets: the request and the parameters of its path.
 */
export interface MockRequest {
    /** The request, to read its headers or body: `await request.json()`. */
    request: Request;
    /** The URL of the request. */
    url: URL;
    /** The `:name` segments of the route: `'/users/:id'` and `/users/7` give `{ id: '7' }`. */
    params: Record<string, string>;
}

/**
 * @summary The answer of a route: a `Response` as it is, `undefined` as an empty 204, any other value as JSON with
 * status 200.
 */
export type MockAnswer = Response | object | string | number | boolean | null | undefined;

/**
 * @summary A function that answers a request of a route, at once or later.
 */
export type MockHandler = (request: MockRequest) => MockAnswer | Promise<MockAnswer>;

/**
 * @summary The routes of the mock plugin: `'GET /users/:id'` or `'/users'` (any method), each with the answer or
 * a function that returns it.
 *
 * @description A route without `://` matches the path of the URL; one with it (`'GET https://api.example.com/me'`)
 * matches the origin and the path. The query is not compared. The first route that matches answers.
 */
export type Routes = Record<string, MockHandler | MockAnswer>;
