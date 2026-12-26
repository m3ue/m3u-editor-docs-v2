---
sidebar_position: 4
title: Failover and Retries
description: Keep streams playing when a source fails, with backup channels, retries, smart failover across providers, and fail conditions.
tags:
  - Proxy
  - Failover
  - Reliability
---

# Failover and Retries

When a stream stops working, M3U Proxy first tries it again, then switches to a backup. Viewers usually see a short pause rather than an error.

Failover only works for streams going through the [proxy](overview#turn-it-on).

## Give channels backups

A channel's backups are other channels carrying the same thing, often from another provider. There are three ways to set them up:

- **By hand:** edit a channel and add **Failover Channels**, in the order to try them.
- **In bulk:** select the backup channels and choose **Add as failover** from the bulk actions, then pick the main channel.
- **Automatically:** [Auto-Merge Channels](../advanced/auto-merge-channels.md) links duplicates across your playlists as failovers after each sync. If your provider reuses its stream IDs, [review the failovers](../advanced/auto-merge-channels.md#review-failovers) now and then.

## What happens when a stream fails

1. **Retry.** The proxy reconnects to the same source, up to 3 times, a second apart. This rides out brief hiccups without switching sources.
2. **Fail over.** If retries don't help, the proxy moves on to the next backup and keeps going down the list.
3. **Give up.** When every backup has failed, the stream ends.

A live stream counts as failed when its connection errors, or when no data arrives for 15 seconds. A movie or episode that stalls mid-play reconnects from where it stopped instead, so the viewer doesn't lose their place.

[Silence Detection](silence-detection) can also trigger failover when a channel's audio goes quiet, and [Strict Live TS](strict-live-ts) adds a faster stall detector for live TV.

To fail over by hand, use **Trigger Failover** on a stream in the [Stream Monitor](stream-monitor).

### When the provider closes a live stream

Some providers drop a live connection while the channel itself is fine. With backups set up, the proxy normally fails over straight away. Switching to a different feed mid-playback can make some players freeze or reconnect.

To reconnect to the same stream first, turn on **Retry the same stream before failing over** in **Settings > Proxy**. If the stream drops again within the **Retry window** (default 60 seconds), or the retry delivers almost no data, the proxy fails over as normal. Each backup gets its own retry. This needs a recent M3U Proxy version.

Without backups, the proxy always reconnects to the same stream after a healthy run, so this setting changes nothing there.

### When the player freezes after a failover

*(v0.13.7+)* Some players stop or freeze when the stream switches sources mid-playback, because the new source's timestamps or format don't line up with the old one. **Normalize live MPEG-TS output** re-encodes the stream through one FFmpeg process that keeps running across failovers, so the player sees one continuous stream.

Turn it on in **Settings → Proxy → Failover & Recovery**, and choose a **Live normalization encoder**: **CPU (libx264)**, **GPU (VAAPI)**, or **Intel Quick Sync (QSV)**. The GPU options need the proxy to have [access to the GPU](hardware-acceleration). To turn it on or off for one channel, use **Normalize live MPEG-TS output** in the channel's proxy settings; channels left on **Inherit global setting** follow the global switch.

- It only applies to direct live MPEG-TS channels. VOD, HLS, DASH, catch-up, and channels with a [transcoding profile](transcoding) are left alone.
- Every normalized stream is transcoded, which costs CPU or GPU time and adds a little delay.
- It needs M3U Proxy v0.4.37 or later. Without [Redis pooling](redis-pooling), also set `ENABLE_SINGLE_PROCESS_TRANSCODING=true` on the proxy.
- If a stream can't be normalized, it doesn't play, rather than quietly playing without normalization.

## Smart failover

By default, the proxy is given the list of backups and tries them in order. With **smart failover**, it asks M3U Editor for the best backup each time, and the editor skips any that can't take another stream right now:

- playlists at their connection limit
- playlists marked as failing (below)

*(Proxy v0.6.0+)* After a smart failover, the stream counts against the connection limit of the playlist or account it switched to, not the one it left.

This is most useful when backups are spread across several providers or accounts. Set it up in **Settings → Proxy → Failover & Recovery**:

| Setting | What it does |
|---|---|
| **Resolver URL** | The address the proxy uses to reach M3U Editor, like `http://m3u-editor:36400`. **Test resolver connection** checks it. |
| **Enable advanced failover logic** | Turns smart failover on. Needs the Resolver URL. |

### Fail conditions

With smart failover on, **Enable playlist fail conditions** lets M3U Editor take a whole playlist out of rotation when its provider returns certain errors. Every channel from that playlist is skipped until it's tried again.

| Setting | Default | What it does |
|---|---|---|
| **HTTP status codes** | None | The responses that mark a playlist as failing, for example `403`, `404`, `502`, `503`. |
| **Invalid timeout (minutes)** | 5 | How long the playlist stays out of rotation. |
| **Clear failed playlists** | | Put every failing playlist back into rotation now. |

## Connection limits

A provider's connection limit is a common reason streams fail to start. Two settings help:

- **Stop oldest stream when limit reached** (**Settings → Proxy**) frees a connection for the new stream by stopping the playlist's oldest one, so channel changes on a one-connection account work. It can also be turned on for a single Playlist Auth.
- [Provider Profiles](../advanced/playlist-pooled_providers.md) pool several accounts from one provider, so each new stream goes to an account with a free connection.

## Tuning

The proxy's [environment variables](configuration#retries-and-failover) control the details. The defaults suit most providers.

| Variable | Default | What it does |
|---|---|---|
| `STREAM_RETRY_ATTEMPTS` | `3` | Retries before failing over. |
| `STREAM_RETRY_DELAY` | `1.0` | Seconds between retries. |
| `STREAM_RETRY_EXPONENTIAL_BACKOFF` | `false` | Wait 1.5 times longer before each retry. |
| `STREAM_TOTAL_TIMEOUT` | `30.0` | Seconds to spend retrying in total. `0` means no limit. |
| `LIVE_CHUNK_TIMEOUT_SECONDS` | `15.0` | Seconds without data before a live stream counts as stalled. |
| `VOD_CHUNK_TIMEOUT_SECONDS` | `5.0` | Seconds without data before a movie or episode reconnects. |
| `MAX_FAILOVER_ATTEMPTS` | `0` | How many backups to try. `0` tries them all. |

For a provider that drops often but comes back quickly, raise the retries and turn on backoff. If you have good backups and want to switch to them sooner, lower the retries to 1 or 2.

The proxy logs each retry and failover at `INFO`. Set `LOG_LEVEL=INFO` on the proxy to see them.
