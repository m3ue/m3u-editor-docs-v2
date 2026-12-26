---
sidebar_position: 4
description: Serve several playlists as one, choosing whether each source adds its live channels, movies, series, or all three.
tags:
  - Resources
  - Playlists
title: Merged Playlists
---

# Merged Playlists

A Merged Playlist serves several playlists as one. Your players get a single login and URL with everything from the sources you pick, for example your main provider plus a movies-only provider.

It always reflects its sources: whatever is enabled in a source playlist appears in the Merged Playlist, and updates as the source syncs. To hand-pick content instead, use a [Custom Playlist](custom-playlist).

:::note Duplicates aren't combined
A channel that two sources both carry appears twice. To link duplicates as failovers of each other, use [Auto-Merge Channels](../advanced/auto-merge-channels.md) on the source playlists.
:::

## Create one

1. Go to **Publish → Merged Playlists** and choose **New merged playlist**. Give it a name and save.
2. Open it and, on the **Playlists** tab, attach the source playlists.

## Choose what each source adds

Each source has its own **Include Live Channels**, **Include VOD**, and **Include Series** switches. All three are on by default. Set them when you attach a playlist, or later with the **Content Types** action on its row.

For example, attach a movies-only provider with only **Include VOD** on, while your main provider keeps all three.

The **Playlists** tab counts what each source contributes. A content type you've turned off shows `0` and "Excluded from merge".

Any playlist can be a source, including a [media server](../integrations/overview.md) playlist and *(v0.13.5+)* the output playlist of your [Networks](../integrations/media_networks_integration.md).

## Add your local media to a provider playlist

*(v0.13.5+)* [Prefer media server sources](playlists#media-server-sources) plays your own copy of titles the provider also has, but titles that are only on your media server aren't added to the provider playlist. To get everything in one lineup, merge the two:

- **Create Merged Playlist with Local Media**, in the provider playlist's actions menu, does it in one step. It creates a Merged Playlist of the provider playlist plus your media server playlists, without listing a title twice. Your existing playlist and its logins are unchanged, so assign your [Playlist Auths](playlist-auth) to the new one to start using it. The action appears once **Prefer media server sources** is on, and needs an Emby, Jellyfin, Plex, or Local Media integration that has synced a playlist.
- To set it up by hand, attach the media server playlist with **Only items not already provided by another playlist** on (also under **Content Types** on its row). It then adds only what no other source in the merge already provides. For series this works per episode: if the provider has only some episodes of a show, your local copies of the missing ones are still added. It's off by default, so a media server source normally adds everything.

## Settings

| Tab | What's in it |
|---|---|
| **General** | Name, user agent, short URLs, and the unique identifier used in its URLs |
| **Auth** | [Playlist Auths](playlist-auth) and the [default login](playlist-auth#default-login) |
| **Output** | Output types, numbering, placeholder guides, the proxy, connection limits, and transcoding. See [Sources](playlists#output). |
| **DVR**, **Requests**, **AIOStreams** | The [DVR](../integrations/dvr_integration.md), [content requests](../integrations/arrs_integration.md), and [AIOStreams](../integrations/aiostreams_integration.md), for the merged lineup as a whole |

For guide data, map an EPG to each source playlist as usual. The Merged Playlist's guide includes them all.

To limit what a Merged Playlist exposes to someone, create an [Alias](playlist-alias) of it. Its channel filter tracks groups per source, so one provider's "Sports" group doesn't bring in another's.
