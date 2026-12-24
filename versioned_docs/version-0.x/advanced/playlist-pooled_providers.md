---
sidebar_position: 7
description: Pool several accounts from the same Xtream or M3U provider into one playlist, so more people can watch at once.
tags:
  - Playlists
  - Advanced
  - Xtream
  - M3U
title: Provider Profiles
---

# Provider Profiles

Most providers limit how many streams one account can play at once. If you have several accounts with the same provider, Provider Profiles pools them into one playlist: each new stream goes to an account with a free connection, so the playlist can play as many streams as all the accounts together.

You keep one playlist, one set of channels, and one lineup for your players. M3U Editor swaps in the right account's login for each stream.

:::note Same provider only
Profiles are for several accounts with **one** provider. Their stream addresses must have the same layout, with only the login (and optionally the server) changing. For a second provider, add another playlist and link the two with [Auto-Merge](auto-merge-channels).
:::

## Set it up

Profiles work with Xtream playlists, and *(v0.14.3+)* M3U/M3U8 playlists, streamed through the [proxy](/docs/proxy/overview), which tracks how many streams each account is using. Turning them on turns on the playlist's proxy. *(v0.14.8+)* To send players straight to the provider instead, use [Redirect mode](#redirect-mode).

1. Edit the playlist, open its **Type** tab, and expand **Provider Profiles**.
2. Turn on **Enable Provider Profiles**. The playlist's own login becomes the **Primary Profile**. **Test Primary** checks it and fills in its connection limit.
3. Under **Additional Profiles**, add each extra account:

| Field | What to enter |
|---|---|
| **Profile Name** | A name for you, like "Second account" |
| **Provider URL** | Leave empty to use the playlist's server. Enter another server from the same provider to use that one. |
| **Username**, **Password** | The account's login |
| **Max Streams** | Its connection limit. **Test** checks the login and fills this in. You can set it lower to keep connections free for other apps. |
| **Priority** | Lower numbers are used first. |
| **Enabled** | Turn an account off without removing it. |

4. Save. The playlist's page shows how many streams each account is using.

### M3U and M3U8 playlists

*(v0.14.3+)* An M3U playlist from an Xtream-style provider can be pooled too. The differences from an Xtream playlist:

- The primary account's login is read from the playlist's **URL** (a `get.php?username=...&password=...` link, or one with `/username/password/` in its path). If it can't be read from there, each stream's own address is used.
- M3U providers can't be asked for their connection limits, so there's no **Test** button. Enter the primary account's limit in **Primary Max Streams**, and each additional account's in its **Max Streams**.
- For an additional account, you can paste its full M3U link into **Provider URL**. The username and password are taken from it, and the link is shortened to the provider's address.
- Streams from a CDN or another host keep that host; only the login in their address is swapped.

## Options

| Setting | What it does |
|---|---|
| **Enable Provider Affinity** | Keep sending each player to the account it used last, so channel changes don't hop between accounts. |
| **Bypass Provider Connection Limits** | Try to start streams even when the provider says an account is full. Some providers' reported limits are wrong. |

The playlist's **Available Streams** (in **Output → Streaming Output**) is still the overall limit across all accounts. `0` means no limit beyond the accounts' own.

## Redirect mode

*(v0.14.8+)* Normally every pooled stream passes through the proxy. With **Redirect Players to Provider** turned on (it appears once **Enable Provider Profiles** is on), M3U Editor picks an account with a free slot when a player asks for a stream, then redirects the player to the provider with that account's login. The video goes straight from the provider to the player, so it uses none of your server's bandwidth.

Turning it on turns off the playlist's proxy. Your players keep using M3U Editor's stream links; only the playback itself moves to the provider.

Since it doesn't need the proxy, Provider Profiles also show for users without the **Use Proxy** permission, and when the proxy integration is turned off. For them, Redirect mode is always on.

:::warning What players and the provider see
Each player gets the provider account's username and password in the stream address, and the provider sees each account used from your viewers' own IP addresses. Some providers ban accounts that are shared this way.
:::

Without the proxy, these don't work for the playlist: transcoding, sharing one connection between viewers of the same channel, **Stop oldest stream when limit reached**, and [failover](/docs/proxy/failover). Streams M3U Editor starts itself, like [DVR](/docs/integrations/dvr_integration) recordings and the in-app player, still go through the proxy and count against the same accounts.

### How busy accounts are counted

Since the streams don't pass through M3U Editor, it can't see when one ends. It counts them in one of two ways:

| Setting | What it does |
|---|---|
| **Poll Provider for Active Connections** | *(Xtream only, on by default)* Ask each account how many streams it's using before picking one. Most accurate, as long as the provider reports its connections correctly. |
| **Provider Count Cache (seconds)** | How long a provider's count is reused before asking again. Default `10`. |
| **Connection Hold (seconds)** | Used when polling is off, and for M3U playlists. Each redirect counts as a busy stream for this long. Default `3600` (an hour). |

Either way, each player (its IP address and login) holds one slot at a time: a new stream from the same player replaces its previous one, so changing channels doesn't use up the pool. When every account is full, the player gets an error instead of a stream.

## Get the most out of your connections

- Viewers watching the same channel share one connection, so ten people watching one game use one account slot.
- **Stop oldest stream when limit reached** in **Settings → Proxy** frees a slot for a new stream when every account is full.
- *(Proxy v0.6.0+)* With [Strict Live TS](../proxy/strict-live-ts.md) on, set `STRICT_LIVE_TS_FAILOVER_OVERLAP_TRIM=true` on the proxy so switching a stream to another account doesn't make playback jump back a few seconds. See [Trimming after a failover](../proxy/strict-live-ts.md#trimming-after-a-failover).
- Set the proxy's **Resolver URL** in **Settings → Proxy**. Pooled accounts use it to keep their stream counts accurate. See [M3U Proxy Setup](/docs/deployment/m3u-proxy-integration#settings-that-affect-the-connection).

## Troubleshooting

| Problem | What to check |
|---|---|
| **Test** fails | The username and password, and the **Provider URL** if you set one. Try the provider's main server. |
| New streams won't start | Every enabled account is at its limit. Check the counts on the playlist's page, wait for a stream to end, or add an account. |
| The primary account stays off after renewing | *(v0.14.4+)* An account the provider reports as expired is turned off automatically. The primary account turns back on once the provider reports it as active again, or as soon as you change the playlist's login. Before v0.14.4 it stayed off. |
| Streams play on one account but not another | Each account must have the same channels. Some providers give different accounts different packages. |
| Redirect mode says accounts are full when they aren't | With polling on, check that the provider reports its connections correctly (the playlist page shows the counts). With polling off, lower **Connection Hold** so finished streams free their slot sooner. |
