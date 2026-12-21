/**
 * @summary A function with the signature of `fetch`, for `http.extend({ fetch })`.
 */
export type Fetch = (url: string | Request, init: RequestInit) => Promise<Response>;
