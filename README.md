# yakiyo.is-a.dev

My portfolio. React, Vite and Tailwind, deployed to GitHub Pages on every push to `main`.

```sh
npm install
npm run dev
```

## Editing content

The name and description at the top of the page come from [`content/intro.md`](content/intro.md). It is normal Markdown: the `#` line is the big heading, and paragraphs, links, bold text and lists all work. The dev server updates as you save, and the deployed site picks it up on the next push to `main`.

Links, projects and the public IDs for the live cards are in [`src/data.ts`](src/data.ts). The browser tab title and link preview text are in [`index.html`](index.html).

## Live cards

| Card | Source |
| --- | --- |
| Playing (hidden when no game is running) | Discord activity through [Lanyard](https://github.com/Phineas/lanyard) |
| Listening | Lanyard's Spotify track, then Last.fm's current track, then the last played one |

Setup:

1. Join the [Lanyard Discord server](https://discord.gg/UrXF2cfJ7F) and set `discordId` in `src/data.ts`.
2. Connect Spotify to Last.fm and set `lastfmUser` in `src/data.ts`.
3. Create a [Last.fm API key](https://www.last.fm/api/account/create). Locally, put it in `.env.local`:

   ```sh
   VITE_LASTFM_API_KEY=your_key
   ```

   For the deployed site, add a repository variable with the same name under Settings > Secrets and variables > Actions > Variables.

The API key is visible in the published site. It is only used for public reads. Never add the Last.fm shared secret.

To preview card states in development, open `/?demo=` with `active`, `phone`, `last`, `long`, `idle`, `loading` or `unavailable`.
