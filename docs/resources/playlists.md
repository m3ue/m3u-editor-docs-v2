---
sidebar_position: 0
description: Add an Xtream login, M3U URL, or file as a source, keep it in sync, and find every source setting.
tags:
  - Getting Started
  - Playlists
title: Sources
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Sources

A source is one playlist from your provider: an Xtream login, or an M3U URL or file. M3U Editor imports its channels, movies (VOD), and series, keeps them in sync on a schedule, and serves your cleaned-up version to your players as a playlist.

Everything else builds on sources. [Custom Playlists](custom-playlist), [Merged Playlists](merged-playlist), and [Aliases](playlist-alias) all draw from them.

:::note Called Playlists in 0.x
0.x called these **Playlists**. In 1.x they're **Sources**, under **Providers → Sources**. Some settings still say "playlist", and the URLs your players load are still playlist URLs.
:::

## Add a source

Go to **Providers → Sources** and choose **New source** (the **+** button). Pick the **Playlist type**, then fill in the source:

<Tabs groupId="playlist-type" queryString>
<TabItem value="xtream" label="Xtream API" default>

1. **Xtream API URL:** the server address from your provider, as `http://host:port` with no trailing slash. Choose **Test connection** next to it to check the login and see your connection limit and expiry date.
2. **Xtream API Username** and **Password.**
3. **Groups and Streams to Import:** choose **Live**, **VOD**, and **Series**.
4. **Import EPG:** on by default. After the first sync, it adds your provider's guide as an [EPG](epg-setup) named after the source, and maps it to your channels every time the guide syncs.

**Input Stream Format** chooses whether streams are imported as MPEG-TS (`.ts`, the default) or HLS (`.m3u8`).

If the provider blocks the default client, set a **User agent**. **Disable SSL verification** is there for providers with broken certificates. *(v0.14.8+)* Both apply to every request M3U Editor makes to the provider, including **Test connection**, testing [Provider Profiles](../advanced/playlist-pooled_providers.md), loading categories in forms, and the account status and health checks. Before, some of these used the default client.

</TabItem>
<TabItem value="m3u" label="M3U URL or file">

Enter the playlist's **URL or Local file path**, or upload the **File**. A local path is read from inside the container, so the file must be in a mounted folder. Only admins can use a local path, since it reads files on the server. Other users can enter a URL or upload the file. Uploads can be up to 1024 MB, unless you change [`UPLOAD_MAX_MB`](../advanced/environment-variables.md).

If the provider blocks the default client, set a **User agent**. **Disable SSL verification** is there for providers with broken certificates.

</TabItem>
</Tabs>

:::note Sources on your local network
Only an admin's sources can use private addresses, like Threadfin or a tuner on your LAN. To allow it for every user, turn on **Allow private playlist and EPG sources for all users** in [Settings → General](../advanced/settings-reference.md#general), or set [`ALLOW_PRIVATE_SOURCE_URLS=true`](../advanced/environment-variables.md).
:::

The wizard then walks through the source's other settings, checking each step before it moves on. They can all be changed later, so it's fine to keep choosing **Next** and save. The first sync starts right away, and a notification tells you when it's done.

:::tip New channels start disabled
By default, imported channels, movies, and series are **disabled**, so a large provider doesn't flood your players. Enable what you want from **Library → Live TV → Groups** (**Enable group channels**), or turn on **Enable new Live channels** (and the VOD and series equivalents) under **Processing → Auto-Enable Settings** before the first sync.
:::

To import only some groups, turn on **Preprocess playlist** under **Processing → Playlist Processing**. After a sync, choose the groups to keep, then sync again.

## Keep it in sync

Sources sync on the schedule in their **Scheduling** tab:

| Setting | What it does |
|---|---|
| **Automatically sync playlist** | On by default. Turn off to sync only when you choose **Sync and Process**. |
| **Sync Schedule** | A cron schedule, like `0 3 * * *` for 3am daily. The field shows the next run. |
| **Backup Before Sync** | Takes a [backup](../advanced/settings-reference.md#backups) before each sync. |
| **Auto resync on failure** | *(v0.13.1+)* On by default. Retries a failed sync instead of waiting for the next scheduled one. |
| **Max retry attempts** | How many retries before giving up until the next scheduled sync (default `3`, up to `10`). |

Retries wait for the **Failed sync retry cooldown** in **Settings → Sync Options** (default 15 minutes). Choosing **Sync and Process** yourself resets the count.

### Protect against bad syncs

When a provider has an outage, it can return a partial list, and a sync would remove most of your channels. **Sync invalidation** cancels a sync like that and keeps what you have. Turn it on in **Settings → Sync Options → Sync Invalidation & Retries** with **Enable sync invalidation**:

| Setting | Default | Cancels the sync when it would remove more than |
|---|---|---|
| **Channel removal threshold** | `100` | this many channels |
| **Series removal threshold** | `100` | this many series |
| **Group/category removal threshold** | `50` | this many groups or categories |

An invalidated sync isn't retried early; it waits for the next scheduled sync. Turn on **Notify on invalidated playlist syncs** in [Alerts](../advanced/alerts.md) to hear about it. The thresholds can also be set with the [`INVALIDATE_IMPORT`](../advanced/environment-variables.md#playlists-and-syncs) environment variables, which lock the fields.

### Sync history

**View Sync Runs** on the source lists each sync with its status and timing. With **Enable Sync Logs** on (under **Output → Playlist Output**), **View Sync Logs** shows what each sync added and removed. *(v0.13.3+)* Logs include series, and can be filtered by **Content Type** and by change.

A source only runs one import at a time. A sync you start while another is importing is skipped, even with **Sync and Process**.

A bad download doesn't replace your channels. If an M3U source clearly isn't a playlist (an HTML error or login page, for example), the sync fails and the source keeps its channels and their guide mappings. The same goes for an uploaded file or local path.

If a sync looks stuck, **Reset Processing State** clears its lock so a new sync can run, and **Reset status** also clears its status and progress. *(v0.14.0+)* Both stop the sync that was running: its remaining steps are skipped, so the sync you start next doesn't run beside it and contact your provider twice. A download that's already underway may still finish, but nothing from it is saved.

## Source settings

Open a source under **Providers → Sources** and choose **Edit Source**. Settings are grouped in tabs:

| Tab | What's in it |
|---|---|
| **General** | Name, **Use Short URLs**, and the source's **Unique Identifier**. The identifier is part of every output URL, so changing it changes them all. |
| **Auth** | [Playlist Auths](playlist-auth) assigned to this source, and its [default login](playlist-auth#default-login). |
| **Type** | The source and credentials, plus [DNS failover URLs](xtream-dns-failover) and [Provider Profiles](../advanced/playlist-pooled_providers.md) for Xtream sources. |
| **Scheduling** | Auto sync, the schedule, and failed-sync retries (above). |
| **Processing** | What happens during and after each sync (below). |
| **Output** | How the source's playlist is served to players (below). |
| **DVR**, **Requests**, **AIOStreams** | Per-source settings for the [DVR](../integrations/dvr_integration.md), [content requests](../integrations/arrs_integration.md), and [AIOStreams](../integrations/aiostreams_integration.md). |

### Processing

| Section | Use it to |
|---|---|
| **Playlist Processing** | Choose which groups to import (with **Preprocess playlist**), match groups by prefix or regex, skip file types like `.mkv`, and **Fetch by category** for providers that time out on one big request. |
| **Dynamic Groups (TMDB)** | Add groups like Trending or Top Comedy, built from TMDB lists, and sort VOD and series into genre groups. See [TMDB Integration](../integrations/tmdb_integration.md#dynamic-groups). |
| **URL Find & Replace Preprocessing** | Fix provider stream URLs (a wrong scheme or port, for example) before channels are saved. |
| **Stream Probing** | Probe streams after each sync to record resolution and codecs. See [Stream Probing](../advanced/stream-probing.md). |
| **Auto-Enable Settings** | Enable new live channels, VOD, and series automatically, and set their defaults for EPG mapping, merging, and probing. |
| **Series Processing**, **VOD Processing** | Fetch provider metadata after each sync, generate [`.strm` files](../advanced/strm-files.md), and include VOD or series in the M3U output. |
| **Media Server Sources** | Play matching files from your media servers instead of provider streams (below). |
| **Auto-Merge Processing** | Link duplicate channels as failovers of each other after each sync. See [Auto-Merge Channels](../advanced/auto-merge-channels.md). |
| **Find & Replace Rules** | Rename channels, groups, or other fields after each sync, with plain text or regex. |
| **Auto Enable/Disable Rules** | Enable or disable channels whose name or title matches a pattern. The last matching rule wins. |
| **Sort Alpha Configs** | Sort groups and channels after each sync. VOD and series can also sort by **Release Date** or **Rating**, and series by **Most Recent Activity**. |
| **Auto-Add to Custom Playlist** | Copy chosen groups into a [Custom Playlist](custom-playlist) after each sync, so new channels in those groups show up there too. See [Auto-Add rules](custom-playlist#auto-add-rules). |

### Output

| Section | Use it to |
|---|---|
| **Playlist Output** | Turn off outputs you don't use (**Enabled output types**: HDHR, M3U, Xtream API, XMLTV), number channels automatically, [keep the provider's order](#keep-the-providers-order), *(v0.13.1+)* **Sort by channel number** instead of by group, strip catch-up, and add `tvg-type` tags (*(v0.14.8+)* using each channel's [stream type](channels-vod-series#stream-type)). |
| **Streaming Output** | **Enable Stream Proxy** to send streams through [M3U Proxy](../proxy/overview.md), proxy and cache logos, set connection limits, and choose [transcoding profiles](../proxy/transcoding.md) and custom HTTP headers. |
| **Cache** | Share [cached downloads](../advanced/cached-content.md) with your other playlists, override the retention mode, and *(v0.14.9+)* [prefetch the next episodes](../advanced/cached-content.md#prefetch-next-episodes) while you watch. |
| **EPG Output** | Generate a placeholder guide for channels without one (**Enable dummy EPG**), and choose which ID channels use in the guide. See [EPGs](epg-setup#placeholder-guides). |

A few output settings are worth knowing:

- **HDHR/Xtream API Streams** is the number of tuners HDHomeRun clients see, and the connection count Xtream clients are told. `0` means unlimited.
- **Available Streams** caps how many streams the proxy will run for this source at once.
- **Provider Timezone** is needed for [catch-up](channels-vod-series#catch-up) (timeshift) to line up. **Get from playlist status** fills it in from your provider.
- **Disable Xtream URL format in M3U output** puts the provider's own stream URLs in the M3U file, for players that can't use the Xtream-style links.

### Keep the provider's order

Three toggles under **Playlist Output** set sort order from the provider on each sync:

| Toggle | Default | Sorts |
|---|---|---|
| **Channel Auto Sort** | On | Channels, in playlist order. On M3U sources, groups too. |
| **Group Auto Sort** | On | Live and VOD groups on Xtream sources, *(v0.13.7+)* in the provider's category order |
| **Category Auto Sort** | Off | *(v0.13.7+)* Series categories, in the provider's order |

Each one replaces any sort order you set by hand, from the next sync. While one is on, the **Sort Order** column on the matching **Groups**, **VOD Groups**, or **Categories** list is locked. To order them yourself, turn the toggle off. Groups and categories you created yourself can always be sorted.

## Media server sources

*(v0.13.2+)* If the same movies and episodes are also in one of your [media servers](../integrations/overview.md) (Emby, Jellyfin, Plex, or Local Media), the source can play those copies instead of the provider's streams. Turn on **Prefer media server sources** under **Processing → Media Server Sources**.

- Items are matched by TMDB, TVDB, or IMDB ID, so the source needs TMDB IDs first. See [TMDB Integration](../integrations/tmdb_integration.md).
- Matching runs when you turn it on, after each source sync, and after each media server sync.
- Players keep the same URLs. If the media server copy can't be reached, playback falls back to the provider.
- With [caching](../advanced/cached-content.md) enabled, the **Cached** column shows a server icon for matched items, and caching can [send titles to Radarr or Sonarr](../advanced/cached-content.md#caching-through-radarr-or-sonarr) instead of downloading them.

The option isn't shown on sources created by a media server integration.

Titles that are only on your media server aren't added to the source. To serve them alongside the provider's, use *(v0.13.5+)* **Create Merged Playlist with Local Media** from the source's actions. See [Merged Playlists](merged-playlist#add-your-local-media-to-a-provider-playlist).

## Source actions

The actions menu on a source has more tools:

| Action | What it does |
|---|---|
| **Sync and Process** | Sync now. |
| **Fetch Provider VOD / Series Metadata** | Fetch details like plot and cast from your provider, for enabled items. |
| **Fetch TMDB Metadata** | Look up TMDB IDs and details. See [TMDB Integration](../integrations/tmdb_integration.md). |
| **Download M3U**, **HDHomeRun URL** | Get the source's playlist outputs. |
| **Duplicate** | Copy the source and its settings. |
| **Copy Changes** | Copy your channel edits (names, logos, numbers, groups, and more) onto matching channels in another source. |
| **Migrate Provider** | Move your whole lineup to a new provider's source (below). |
| **Review Failovers** | *(v1.0.0+)* Check failovers whose channels may no longer be the same. See [Review failovers](../advanced/auto-merge-channels.md#review-failovers). |
| **Create Merged Playlist with Local Media** | *(v0.13.5+)* With **Prefer media server sources** on, create a [Merged Playlist](merged-playlist#add-your-local-media-to-a-provider-playlist) of this source plus your media server libraries. |
| **Purge Series** | Delete every series in the source. |

*(v0.15.0+)* The **Public URL** action (the guest portal) is gone: people with a login for the source watch in a browser with the [M3U TV web app](playlist-auth#watching-in-a-browser) instead.

### Moving to a new provider

**Migrate Provider** moves your channel setup onto another source, for example when you switch providers. Nothing changes until you've reviewed it:

1. **Configure:** choose the **Replacement playlist**, how channels are matched (shared TVG ID or stream ID, then normalized name or title), and what to copy (enabled state, group, order, number, names, logos, EPG mapping, and more). **Preserve EPG mappings** re-points mappings at the new provider's guide where it can. **Update Custom Playlist membership** swaps the new channels into your Custom Playlists.
2. **Preview:** check every match. You can change a match, and include or exclude channels.
3. **Apply migration:** it runs in the background, and you're notified when it's done.

Your settings are copied onto the replacement source, and the original source is left as it was. Point your players at the replacement source's playlist URLs to start using the new provider.

**Disable channels that are not in this lineup** turns off unmatched channels on the new source. Nothing is deleted.

## Change a source from a script

You can update a source's URL and credentials with the API, for example to rotate credentials automatically. Create a token under **API Tokens** (in the account menu at the bottom of the sidebar), then:

```http
PATCH /playlist/{uuid}
Authorization: Bearer {token}
Content-Type: application/json

{
  "url": "https://new-provider.com:8080",
  "username": "new_username",
  "password": "new_password",
  "resync": true
}
```

For an M3U source, send only `url`. `resync: true` starts a sync straight away. `GET /user/playlists` lists your sources and their UUIDs. The full API is documented in the app under **Settings → API → API Docs**.
