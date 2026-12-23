---
slug: ready-to-launch
title: "Ready to launch: try M3U Editor 1.x"
description: The Rust version of M3U Editor is ready for testing. How to set it up or upgrade, how much faster and lighter it is, plugins coming back, and what got fixed along the way.
authors: [sparkison]
tags: [editor, release]
image: /img/blog/ready-to-launch/featured.jpg
---

A couple of weeks ago I shared [the plan](./2026-12-11-a-new-foundation.md): M3U Editor is moving from Laravel PHP to Laravel for Rust, with a new interface. Today it's ready for you to try. 1.x is out for testing, just in time for Christmas. 🎄

![A developer at a desk in front of a big LAUNCH button, with a whiteboard reading "M3U Editor migration: Laravel PHP to Laravel Rust" and a screen reading "Ready to launch!"](/img/blog/ready-to-launch/featured.jpg)

<!-- truncate -->

## Try it

1.x is still in testing, so it isn't on the `latest` tag yet. `latest` stays on 0.x until 1.x is stable. To try 1.x, use the `experimental` tag for both the editor and the proxy:

```bash
IMAGE_TAG=experimental
```

### A new install

Use any of the [Docker Compose files](/docs/next/deployment/docker-compose) as you would today, with `IMAGE_TAG=experimental`. Nothing else changes: the same ports, folders and variables, with PostgreSQL and Redis built in, or your own.

### Upgrading from 0.x

Read the [upgrade guide](/docs/next/upgrading-to-1x) first. The short version:

1. **Be on 0.14.0 or newer.** 1.x upgrades from 0.14.0 onward.
2. **Back up** your database and `data` folder.
3. **Use PostgreSQL.** Set `DB_CONNECTION=pgsql`.
4. Set `IMAGE_TAG=experimental`, pull, and recreate the container.

Your playlists, channels, EPGs, users and settings come along, and the database is upgraded in place on the first start. If you need to go back, restore your backup on a 0.x image.

:::caution A correction about SQLite
In the last post I said the SQLite to PostgreSQL migration would run for you when you upgrade. It doesn't: 1.x won't start on SQLite, and the migration only runs when you ask for it with `SQLITE_MIGRATE=true`. If you're on SQLite, follow the [SQLite to PostgreSQL guide](/docs/next/advanced/sqlite-to-postgres) before or during the upgrade. Sorry for the confusion!
:::

### The docs have versions now

The docs site now has a version picker in the top bar. **0.x** is still the default, and **1.x** lives at [/docs/next](/docs/next/intro). The 1.x docs follow the new menus and cover what changed, such as the new `m3ue` command that replaces `php artisan`:

```bash
docker exec -it m3u-editor m3ue <command>
```

## Faster and lighter

One of the main reasons for the move was to do more with less, especially on a NAS or a small home server. To see how much, we ran 0.14.12 and 1.0.0-alpha.8 side by side with the benchmark in the M3U Editor repository ([`tools/bench`](https://github.com/m3ue/m3u-editor/tree/experimental/tools/bench)). Both served the same generated provider of 20,000 live channels, 30,000 movies and 6,000 series, with each container limited to 2 CPUs and 4 GB of memory:

| | 0.14.12 | 1.0.0-alpha.8 |
|---|---|---|
| Idle memory | 0.71 GiB fresh, 0.82 GiB after load | 0.29 GiB fresh, 0.47 GiB after load |
| Xtream live list (7.2 MB) | 2.1 s cold, 1.8 s warm | 0.32 s cold, 0.28 s warm |
| Xtream VOD list (11.2 MB) | 3.0 s cold, 3.0 s warm | 0.38 s cold, 0.40 s warm |
| Xtream series list (3.4 MB) | 0.54 s cold, 0.52 s warm | 0.07 s cold, 0.06 s warm |
| Guide (17.2 MB) | 3.1 s cold, 0.12 s warm | 0.54 s cold, 0.07 s warm |
| 1 client refreshing | 4.1 s, 1.0 GiB peak | 0.71 s, 0.4 GiB peak |
| 8 clients refreshing at once | 38.3 s, 1.3 GiB peak | 6.1 s, 0.6 GiB peak |
| 24 clients refreshing at once | 116.1 s, 1.7 GiB peak | 18.5 s, 0.7 GiB peak |

That's 6 to 8 times faster on every list, and about 6 times faster with 1, 8 or 24 players refreshing at once, every request answered. It idles at well under half the memory, and peaks at less than half under load.

A community member ran a similar comparison on their own server earlier in testing, with 0.14.9 and 1.0.0-alpha.3 on their own provider:

| | 0.14.9 | 1.0.0-alpha.3 |
|---|---|---|
| Idle memory | 1.4 GiB | 0.5 GiB fresh, 0.8 GiB after load |
| Xtream VOD list (14 MB) | 5.9 s | 1.5 s |
| Xtream series list (3.4 MB) | 2.1 s | 0.16 s |
| Live channel list | 0.15 s | 0.06 s |
| Guide (12 MB) built from scratch | 1.4 s | 0.2 s |
| 8 clients refreshing at once | 50 s, 3.6 GiB peak | 24 s, 0.9 GiB peak |
| 24 clients refreshing at once | 249 s, 6.9 GiB peak | 74 s, 1.3 GiB peak |

The lists tell the same story, 4 to 13 times faster. Under load, alpha.3 was only 2 to 3 times faster and turned some requests away with 24 clients (8 of 120 answered "busy"). The later alphas fixed that, as the first table shows.

Our runs were on a Mac, and even limited to 2 CPUs it's quicker than most NAS processors, so expect slower times on a NAS. The gap between 0.x and 1.x should hold, though: the community run, on different hardware, shows it too.

If you'd like to measure your own install, [`tools/bench`](https://github.com/m3ue/m3u-editor/tree/experimental/tools/bench) has the steps.

## What's new

1.x is mostly a one-to-one port, so the features you rely on work as they did. A few things are new or better:

- **A new interface.** Built on React and shadcn/ui, with the menu regrouped by what you're doing (Providers, Library, Publish, Guide & DVR), light and dark themes, and pages that work on a phone. Admins can reorder and hide menu entries for everyone in **Settings → Navigation**.
- **Faster editing.** Edit and view channels in a sheet without leaving the list, drag to reorder groups, categories, channels and a custom playlist's items, and select every row of a table, not just the page, for a bulk action.
- **Plugins are back.** Plugins now run as sandboxed JavaScript, and each one can only reach what you trust it with. The official TV Logos, Channels DVR and YouTubearr plugins are already ported and install from **Plugins → Discover plugins**. Plugins written for 0.x need updating, and the [plugin docs](/docs/next/extensions/overview) cover how.
- **Watch in a browser with M3U TV.** The old guest portal is replaced by the M3U TV web app, built into the editor. Old guest portal links take you there.
- **A web server built in.** Caddy now runs inside the container, so there's nothing to set up. If you put your own reverse proxy in front, point it at `APP_PORT`.
- **AIOStreams in the player.** Play AIOStreams releases from the Browse Catalog in the in-app player, with Continue Watching.

## What got fixed

Porting one function at a time meant reading every line again, and that turned up bugs. Some highlights:

- A stream that fails over to another playlist now counts against that playlist's connections, not the original's.
- A source sync that fails for any reason now shows as failed, instead of looking stuck.
- You're now told when a Series or VOD `.strm` sync finishes.
- Bulk actions on very large selections no longer time out.
- Episodes play from the series page, and the Group select in the channel and VOD forms shows your groups.

## What's not ported yet

A few pages haven't moved over yet and show a placeholder for now. If something you rely on is missing, stay on 0.x for now, or let us know so we can bump it up the list.

## Tell us how it goes

This is a test release, so please kick the tires and tell us what you find, good or bad. Bugs go to [GitHub](https://github.com/m3ue/m3u-editor/issues), and questions and feedback to [Discord](https://discord.gg/rS3abJ5dz7).

Happy holidays, and thank you for being part of this. 🎁
