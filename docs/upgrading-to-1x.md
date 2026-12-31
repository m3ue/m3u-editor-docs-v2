---
sidebar_position: 2.5
description: Move an existing 0.x install to M3U Editor 1.x, and what changes on the way.
tags:
  - Getting Started
  - Installation
  - Upgrading
title: Upgrading to 1.x
---

import { Steps, Step } from '@site/src/components/Steps';

# Upgrading to 1.x

M3U Editor 1.x is a port of 0.x from Laravel PHP to Laravel for Rust, with a new interface. Your playlists, channels, EPGs, users, and settings carry over, and the public URLs your players use (Xtream API, M3U, EPG, and HDHomeRun) stay the same. A few things work differently, listed below.

:::warning 1.x is in alpha
Until 1.0 is released, 1.x is for testing. Keep a backup of your 0.x install, and see [Going back](#going-back) before you start.
:::

## Before you start

- **Update to 0.14.0 or newer first.** 1.x upgrades databases from v0.14.0 on, and stops with an error on an older one. Updating to the newest 0.x release is best.
- **Take a backup** in **Backup & Restore**, and copy your `./data` folder somewhere safe.
- **Check your plugins.** 0.x plugins don't run on 1.x (see [Plugins](#plugins)).
- **Still on SQLite?** 1.x runs on PostgreSQL only. You'll move over as part of the upgrade, with the [SQLite to PostgreSQL migration](./advanced/sqlite-to-postgres.md).

## Upgrade

<Steps>
<Step title="Switch the image tag">

In your `.env`, next to your compose file:

```bash
IMAGE_TAG=experimental
```

This moves both the editor and the proxy to their 1.x builds. If your compose file names the images without `${IMAGE_TAG}`, change their tags to `experimental` instead.

</Step>
<Step title="Check the database settings">

The `m3u-editor` service needs `DB_CONNECTION=pgsql`. The shipped compose files already set it. If you were on SQLite, add the settings from [SQLite to PostgreSQL](./advanced/sqlite-to-postgres.md) now, including `SQLITE_MIGRATE=true`.

</Step>
<Step title="Pull and recreate">

```bash
docker compose pull
docker compose up -d
docker compose logs -f m3u-editor
```

The first start updates the database, which can take a minute on a large install.

</Step>
<Step title="Sign in and check">

Sign in with the same account. Check your sources, EPGs, and custom playlists, then sync a playlist and an EPG.

</Step>
</Steps>

## What's different

### The interface

The interface is new, built with React and shadcn/ui, with light, dark, and system themes. The pages are the same ones, regrouped in the sidebar:

| 0.x | 1.x |
|---|---|
| **Playlist → Playlists** | **Providers → Sources** |
| **EPG → EPGs**, **Merged EPGs** | **Providers → EPGs** |
| **Integrations → Media Servers** | **Providers → Media Servers** |
| **Playlist → Easy Editor**, **Live Channels**, **VOD Channels**, **Series**, **Cached Downloads**, **Integrations → Download Queue** | **Library** |
| **Playlist → Custom Playlists**, **Merged Playlists**, **Playlist Aliases**, **Integrations → Networks** | **Publish** |
| **Playlist → Playlist Auths**, **Playlist Viewers** | **Publish → Access** |
| **EPG → EPG Maps**, **EPG Channels**, **AED Profiles** | **Guide & DVR → Guide Mapping** |
| **DVR** | **Guide & DVR → Recordings** |
| **Proxy**, **Playlist → Stream File Settings**, **Integrations → Watch Tracking** | **Streaming** |
| **Tools**, **Plugins** | **System** |
| **Tools → API Tokens** | **API Tokens**, in the account menu |

Admins can reorder and hide sidebar entries for everyone in **Settings → Navigation**.

### Watching in a browser

If you're coming from a version before 0.15.0, the guest portal (`/playlist/v/{uuid}`) is gone. The [M3U TV web app](./m3u-tv/overview.md#in-a-browser) at `/m3u-tv/` replaces it, and old guest portal links open the web app. If people use those links, install the web app from **Settings → TV App** before you upgrade (it's there since 0.14.6). Until it's installed, the links only show a message that it isn't.

### Plugins

Plugins are now JavaScript, running in a sandbox (plugin API 2). 0.x plugins are PHP and don't run on 1.x: they're left off the list until they're ported. The official plugins (TV Logos, Channels DVR, and YouTubearr) have been, and install from **System → Plugins**. See [Plugins](./extensions/overview.md).

Not ported yet: plugin API endpoints. Gone: the malware scan, installing from a path on the server, and plugin-owned database tables. Plugins keep their records in [`ctx.store`](./extensions/developing-plugins.md#stored-entries) instead.

### Commands in the container

`php artisan` is gone. Run commands with `m3ue` instead:

```bash
docker exec -it m3u-editor m3ue app:reset-sync-process
```

`docker exec m3u-editor m3ue list` lists them all.

### Environment variables

These 0.x variables are no longer used, and can be removed:

| Variable | Why |
|---|---|
| `NGINX_ENABLED`, `FPMPORT`, `NGINX_READ_TIMEOUT` | The container's web server is built in. See [Web server](./advanced/environment-variables.md#web-server). |
| `HORIZON_*_MAX_JOBS`, `HORIZON_*_MAX_TIME`, `HORIZON_*_MEMORY`, `HORIZON_PLUGIN_*` | Workers are configured differently. See [Background workers](./advanced/environment-variables.md#background-workers). |
| `COPILOT_PROVIDER`, `COPILOT_MODEL` | Pick these in **Settings → AI Copilot**. Provider API keys still work. |
| `LOG_ANONYMIZE`, `REVERB_VERIFY`, `XTREAM_MOVIE_FOLDER`, `XTREAM_SERIES_FOLDER`, `XTREAM_STRM_FOLDER` | No longer read. |

`ALLOW_PRIVATE_SOURCE_URLS` and `UPLOAD_MAX_MB` work the same in both versions, so keep them if you've set them.

If you run the **fully external** setup, update your `nginx.conf` or `Caddyfile` from the repository: they now proxy to the editor's `APP_PORT`, and the shared `app-public` volume is no longer needed.

## Going back

1.x adds to the database, so the safe way back to 0.x is your backup:

1. Set `IMAGE_TAG` back to `latest` (or your 0.x version).
2. Restore the `./data` folder and database you saved before upgrading. On the embedded PostgreSQL, that's its volume too.
3. `docker compose up -d`.

If you moved from SQLite, your SQLite file is still in `./data/database/`, and 0.x uses it again once `DB_CONNECTION` is back to `sqlite`.

## Something not right?

1.x is new, so please report what you find on [GitHub](https://github.com/m3ue/m3u-editor/issues) or [Discord](https://discord.gg/rS3abJ5dz7), with your version from the dashboard.
