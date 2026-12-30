# yakiyo.is-a.dev

My portfolio. React, Vite and Tailwind, deployed to GitHub Pages on every push to `main`.

```sh
npm install
npm run dev
```

## Editing content

The name and description at the top of the page come from [`content/intro.md`](content/intro.md). It is normal Markdown: the `#` line is the big heading, and paragraphs, links, bold text and lists all work. The dev server updates as you save, and the deployed site picks it up on the next push to `main`.

The projects are the account's pinned GitHub repositories, most starred first. They are looked up when the site is built, and the deployed site rebuilds daily. To change them, change your pins or the repository descriptions on GitHub. Building locally needs the [GitHub CLI](https://cli.github.com), signed in with `gh auth login`.

Links and the public IDs for the live cards are in [`src/data.ts`](src/data.ts). The browser tab title and link preview text are in [`index.html`](index.html).

## Live cards

Both cards load once per page visit. Reload the page to see changes.

| Card | Source |
| --- | --- |
| Playing, or Coding when only an editor is open (hidden otherwise) | Discord activity through [Lanyard](https://github.com/Phineas/lanyard) |
| Listening | Lanyard's Spotify track, then `musicSource`: the current track, or the last played one |

All settings are in `live` in [`src/data.ts`](src/data.ts). Lanyard needs `discordId` and membership of its [Discord server](https://discord.gg/UrXF2cfJ7F).

### Music from ListenBrainz (spare)

Needs no server or key, but was slow to pick up new songs. To use it, connect Spotify in your [ListenBrainz](https://listenbrainz.org) settings, set `listenbrainzUser` and change `musicSource` to `"listenbrainz"`.

### Music from Spotify (active)

Spotify needs a private login, so a small Cloudflare Worker in [`worker/`](worker) holds it and publishes only the track. The Spotify app's owner needs Spotify Premium.

1. In `worker/`, run `npm install`, `npx wrangler login` and `npm run deploy`. Note the `workers.dev` address it prints, and commit the KV id it adds to `wrangler.jsonc`.
2. Create an app in the [Spotify dashboard](https://developer.spotify.com/dashboard) with the Web API and the redirect URI `https://YOUR-WORKER-ADDRESS/callback`.
3. Run `npm run set-id`, then `npm run set-secret`. Paste each value when prompted, not into the command.
4. Open `https://YOUR-WORKER-ADDRESS/login` and approve access.
5. Set `workerUrl` in `src/data.ts`.

Spotify logins expire after 6 months. When the Worker's address shows `login_required`, open `/login` again.

### Previewing states

In development, open `/?demo=` with `active`, `coding`, `phone`, `last`, `long`, `idle`, `loading` or `unavailable`.

## Games and anime page

[`/hobbies/`](hobbies/index.html) is a second HTML page, built from [`src/hobbies/`](src/hobbies). Its settings are also in `live` in [`src/data.ts`](src/data.ts).

- **AniList:** set `anilistUserId`. To find it, run `{ User(name: "NAME") { id } }` at [anilist.co/graphiql](https://anilist.co/graphiql). No key is needed, but the profile must be public.
- **PlayStation:** make a free [PlatPrices](https://platprices.com/trophy-card) account, link your PSN account and turn on the trophy cards. Put the address of the 600 by 140 "hunter" card in `platprices.cardUrl` and your profile address in `platprices.profileUrl`.
- **Steam:** goes through the Worker, which asks Steam at most about once an hour and keeps the last good answer.
  1. Set game details to public in your Steam privacy settings.
  2. Put your 64-bit Steam id in `STEAM_ID` in [`worker/wrangler.jsonc`](worker/wrangler.jsonc).
  3. Get a [Steam Web API key](https://steamcommunity.com/dev/apikey). In `worker/`, run `npm run set-steam-key` and paste it when prompted.
  4. In `worker/`, run `npm run deploy`. The Worker's `/steam` address should then show your games.
