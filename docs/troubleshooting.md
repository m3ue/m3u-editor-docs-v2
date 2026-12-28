---
sidebar_position: 99
description: Fixes for the most common problems with installing, syncing, playback, guide data, and players, and where to get help.
tags:
  - FAQ
  - Troubleshooting
  - Help
title: Troubleshooting
---

# Troubleshooting

Find your problem below. Most pages in these docs also end with their own troubleshooting section. If you're still stuck, see [Getting help](#getting-help).

## Installing and signing in

| Problem | What to check |
|---|---|
| The page won't load | `docker compose ps` shows every container as `healthy`. The first start takes a minute or two. `docker compose logs -f m3u-editor` shows what's happening. |
| Links in the app point to `localhost` | Set `APP_URL` to your server's address, without the port, and recreate the container. See [Editor Configuration](./configuration.md#application). |
| The default login doesn't work | It's `admin` / `admin` on a new install. After you change it, use your new password. |
| Progress bars and notifications don't update | Live updates use websockets. **Settings → General → Test WebSocket** checks them. Behind a reverse proxy, allow websockets; see [Reverse Proxy and HTTPS](./deployment/caddy-vs-nginx.md#what-the-reverse-proxy-needs). |
| The proxy shows as not connected | **Settings → Proxy → Test connection**, then [M3U Proxy Setup](./deployment/m3u-proxy-integration.md#troubleshooting). |

## Sources and syncs

| Problem | What to check |
|---|---|
| The sync finished but there are no channels in my player | New channels are imported **disabled**. Enable the groups you want. See [Sources](./resources/playlists.md#add-a-source). |
| `cURL error 56: Recv failure: Connection reset by peer` | Your provider closed the connection. Open the playlist URL in a browser on the same network. If that works, copy your browser's user agent into the source's **User agent** field. |
| `Invalid EXTINF format` | A line in the M3U file is malformed. A normal line looks like `#EXTINF:-1 tvg-id="id" tvg-name="Name" tvg-logo="https://example.com/logo.png" group-title="Group",Title`. |
| `URL host ... resolves to a private/reserved IP` | Only an admin's sources and EPGs can use addresses on your local network. To allow it for every user, turn on **Allow private playlist and EPG sources for all users** in [Settings → General](./advanced/settings-reference.md#general), or set [`ALLOW_PRIVATE_SOURCE_URLS=true`](./advanced/environment-variables.md). |
| `Only admins can use private addresses` | Your media server, AIOStreams, Sonarr, Radarr, or channel is on the local network, and you aren't an admin. An admin can turn on **Allow private servers and channels for all users** in [Settings → General](./advanced/settings-reference.md#general). |
| A playlist, EPG, or backup file is too large to upload | Raise [`UPLOAD_MAX_MB`](./advanced/environment-variables.md). If you use a reverse proxy, [raise its limit](./deployment/caddy-vs-nginx.md) too. |
| `Invalid playlist file` | M3U Editor couldn't download or read the playlist, or what it got isn't one. Open the URL in a browser: an expired login or blocked request often returns a web page instead. Your existing channels are kept. |
| Large syncs time out | Turn on **Fetch by category** in the source's **Processing** tab, or raise `PLAYLIST_DOWNLOAD_TIMEOUT`. |
| A media server sync times out | Raise `MEDIA_SERVER_REQUEST_TIMEOUT` for a slow or remote server, and `MEDIA_SERVER_SYNC_TIMEOUT` for a very large library. See [Environment variables](./advanced/environment-variables.md). |
| Titles removed from my media server are still listed | *(v0.14.9+)* If any movie or series failed during a sync, that sync keeps the existing movies or series instead of removing ones it didn't see, so a partial sync can't wipe your library. Fix whatever made those items fail (often a timeout, see the row above) and they are removed on the next clean sync. |
| A sync removed most of my channels | Your provider probably returned a partial list. Turn on [sync invalidation](./resources/playlists.md#protect-against-bad-syncs) to stop this happening again. |
| A source shows a spinner that never stops | Choose **Reset Processing State** on the source, then sync again. |
| Syncs are queued but nothing runs | Check **System → Logs → Job Monitor**. If nothing has run for a long time, use **Reset Queue** in **Settings → Sync Options**. See [Job Monitor](./advanced/job-monitoring.md). |

## Playback

| Problem | What to check |
|---|---|
| A channel won't play | Try it with the **Play** button in M3U Editor. If it fails there too, the provider's stream is down, or you're at your connection limit. |
| `This stream couldn't be loaded` in the in-app player | The provider's stream is down, or your browser can't play its format. Choose **Retry**. If it keeps failing but plays in other players, see [below](#the-in-app-player-wont-play-a-channel). |
| "Too many connections" | Your provider's connection limit is reached. Use [Stop oldest stream when limit reached](./proxy/failover.md#connection-limits), or pool accounts with [Provider Profiles](./advanced/playlist-pooled_providers.md). |
| Streams buffer or loop in Kodi | Turn on [Strict Live TS](./proxy/strict-live-ts.md) for the playlist. |
| HLS streams loop every few seconds | Turn on [Sticky Sessions](./proxy/sticky-sessions.md) for the playlist. |
| A stream drops and doesn't come back | Give the channel [failovers](./proxy/failover.md), and proxy the playlist. |
| Transcoded streams stutter | The CPU can't keep up. Use a [GPU](./proxy/hardware-acceleration.md), or a lighter profile. Check the encoder speed in the [Stream Monitor](./proxy/stream-monitor.md). |

### Why stream links point at M3U Editor even with the proxy off

Players always get links to M3U Editor, like `http://your-server:36400/live/user/pass/1234.ts`. When someone plays one, M3U Editor checks whether the proxy is on for it. If it is, the stream goes through the proxy. If not, the player is redirected to the provider's address and plays from there directly. This lets M3U Editor apply logins, limits, and failover, and is expected.

### The in-app player won't play a channel

Browsers can only play a few video formats, so most IPTV streams need transcoding to play inside M3U Editor:

1. Go to **Streaming → Stream Profiles** and choose **Generate Default Profiles**.
2. In **Settings → Proxy**, under **In-App Player Transcoding**, choose a **Default Live Transcoding Profile**, and a **VOD and Series Transcoding Profile** if movies don't play either.

These only affect the in-app player. Your players use the profiles set on each playlist. Seeking in a movie or episode isn't possible while it's being transcoded. See [Transcoding](./proxy/transcoding.md).

## Guide data

| Problem | What to check |
|---|---|
| Channels have no guide | The EPG synced and has channels, and the channels are mapped. Filter **Library → Live TV** by **EPG is not mapped**. See [EPGs](./resources/epg-setup.md#check-the-guide). |
| The guide is hours off | Set the channel's **EPG Shift**, or bulk-set it with **Set EPG shift**. |
| The guide matches the wrong channels | Adjust the EPG map's settings, or review its candidates. See [Improve the matches](./resources/epg-setup.md#improve-the-matches). |
| Event channels have no guide | Use [Advanced EPG Dummies](./advanced/advanced-epg-dummies.md). |

## Players

| Problem | What to check |
|---|---|
| The player can't connect | Use your server's LAN IP or domain, not `localhost`, and check port `36400` is reachable. See [Client Configuration](./client_configuration.md#troubleshooting). |
| The login is rejected | The playlist's [default login](./resources/playlist-auth.md#default-login), and whether the Playlist Auth is enabled and not expired. |
| Movies and series are missing | They come through the Xtream API. For M3U players, turn on **Include VOD in M3U output** and **Include series in M3U output**. |
| M3U TV can't connect | **Enhanced output enabled** must be on in **Settings → General**. See [M3U TV](./m3u-tv/overview.md). |

## Getting help

When you ask for help, it's much quicker with details:

- **System → Logs → Debug Logs** shows M3U Editor's log. Copy the lines around the problem.
- **System → Logs → Job Monitor** shows failed background jobs and their errors.
- `docker compose logs m3u-proxy` shows the proxy's log, for streaming problems.
- M3U TV can send its logs to the editor; see [Logs and Diagnostics](./m3u-tv/logs-diagnostics.md).

Then ask on [Discord](https://discord.gg/rS3abJ5dz7), or open an issue on [GitHub](https://github.com/m3ue/m3u-editor/issues). Include your version (shown in the page footer), your setup (all-in-one or modular), and what you tried. Logs hide passwords by default, but check before posting.
