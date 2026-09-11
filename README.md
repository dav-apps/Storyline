# Storyline
Storyline is the one place to get all your news.

🌟 Streamlined News Feed\
Access news from a multitude of sources, all in one convenient feed.

📌 Personalized Feed\
Follow your favorite publishers and customize your feed to match your interests. Tailor your news experience to suit your preferences, ensuring you never miss out on what matters most to you.

☁ Seamlessly sync across devices\
Log in with your dav Account to effortlessly synchronize your feed and preferences across all your devices.

<img src="https://dav-misc.fra1.cdn.digitaloceanspaces.com/StorylineScreenshot.png" alt="Storyline Screenshot" width="320" />

## Getting started
You can find Storyline on [storyline.press](https://storyline.press/).

<a href='https://storyline.press/' target="_blank"><img src='https://dav-misc.fra1.cdn.digitaloceanspaces.com/PWA-white-en.svg' height="48" /></a>

## Contributing

### Local development

Use Node.js 24.15 or newer within the Node 24 release line (the full supported
range is declared in `package.json`). Install dependencies with `npm ci`, then
run `npm run dev` to start Storyline on port 3004.

`npm run build:prod` builds the Angular 22 browser/server bundles and prerenders
static routes. The build needs network access to inline the Google Fonts used
by the application. Run `npm test` after building to check Apollo error handling,
prerendered Lit markup, and request-time SSR. `npm start` serves the production
build on port 4000, or the port set by `PORT`.

### Lit server rendering

`@dav-apps/ssr-angular` renders the shadow DOM of `dav-ui-components` on the
server. Its initialization import must stay first in `src/main.ts`,
`src/main.server.ts`, and `server.ts`. `provideLitSsr()` and
`provideLitHydration()` handle server rendering and browser hydration.

Version 0.1.0 of `ssr-angular` declares Angular 19/20 peer dependencies. The
targeted npm overrides in `package.json` resolve its three Angular peers to
Storyline's Angular 22 packages. This combination is covered by the SSR tests;
remove the overrides when the library declares Angular 22 support upstream.

The server allows `storyline.press`, `www.storyline.press`, and localhost by
default. For staging or other deployment domains, set `NG_ALLOWED_HOSTS` to a
comma-separated list of all allowed hostnames. This replaces the default list.

We are currently not accepting any contributions, but if you have any feature requests or ideas for how to improve the app, you can always create an issue.

## Licensing

The code in this project is licensed under MIT license.
