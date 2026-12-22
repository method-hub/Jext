/**
 * @summary Where a store keeps its values.
 * @description `local` is `localStorage`, `session` is `sessionStorage`, `memory` is a `Map` of the page. Memory is
 * also the fallback when the requested area cannot be opened, the area on a server and the test double.
 */
export type Area = 'local' | 'session' | 'memory';
