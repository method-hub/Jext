import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';
import type { BrowserCommand } from 'vitest/node';
import browserServer from './tests/support/browser-server.ts';
import { alias } from './vitest.config.ts';

/** The requests the offline command cuts: the echo route of the test server, not the connection of the runner. */
const OFFLINE = '**/__test/echo**';

/**
 * @summary Cuts the requests of the page to the test server as a lost network does, or lets them through again.
 * @description Turning the whole context offline would also cut the runner from the page, so the command aborts the
 * echo route with the error of a lost connection instead. Only the browser scenarios use it.
 * @param context - The Playwright context of the test.
 * @param offline - Whether the page is offline.
 */
const setOffline: BrowserCommand<[boolean]> = async (context, offline) => {
  const { page } = context as unknown as {
    page: {
      route(url: string, handler: (route: { abort(code: string): Promise<void> }) => unknown): Promise<void>;
      unroute(url: string): Promise<void>;
    };
  };

  await (offline ? page.route(OFFLINE, (route) => route.abort('internetdisconnected')) : page.unroute(OFFLINE));
};

/**
 * Browser tests: Vitest runs each test file in real Chromium, Firefox and WebKit through Playwright.
 * `npm run tests:browser` runs all three, `npm run tests:browser -- --project chromium` one of them.
 * `tests/support/browser-server.ts` answers requests on the same origin, because a browser cannot start a server.
 *
 * `--mode scenario` (`npm run tests:scenario:browser`) runs the browser scenarios instead (ADR 0019): the files in the
 * `Scenario/Browser` folder of each package, a longer timeout and the command `setOffline`. They run with the other
 * scenarios, when develop is merged into main, not on every pull request.
 */
export default defineConfig(({ mode }) => {
  const scenario = mode === 'scenario';

  return {
    plugins: [browserServer()],
    resolve: { alias },
    test: {
      include: scenario
        ? ['packages/*/tests/Scenario/Browser/**/*.test.ts']
        : ['tests/Browser/**/*.test.ts', 'packages/*/tests/Browser/**/*.test.ts'],
      testTimeout: scenario ? 60_000 : undefined,
      browser: {
        enabled: true,
        headless: true,
        provider: playwright(),
        commands: scenario ? { setOffline } : {},
        instances: [{ browser: 'chromium' }, { browser: 'firefox' }, { browser: 'webkit' }],
      },
    },
  };
});
