---
sidebar_position: 1
description: Organize what a playlist imports - enable groups, rename and renumber channels, add failovers, merge groups, and manage movies and series.
tags:
  - Getting Started
  - Playlists
  - Channels
title: Channels, VOD, and Series
---

# Channels, VOD, and Series

Once a playlist has synced, its content is split into three areas in the sidebar:

| Area | Holds | Organized by |
|---|---|---|
| **Live Channels** | Live TV channels | **Groups** |
| **VOD Channels** | Movies | **Groups**, plus TMDB **Dynamic Groups** |
| **Series** | TV series, with their seasons and episodes | **Categories**, plus TMDB **Dynamic Groups** |

Each list shows every playlist's content together. Use the **Playlist** filter to work on one.

Your changes are kept separately from what the provider sends, so syncing never undoes them. A renamed channel keeps its new name, and clearing the field brings back the provider's.

## Choose what's included

Only **enabled** items appear in your outputs, and new imports start disabled unless you've changed that in the source's [Auto-Enable Settings](playlists#processing).

The quickest way to build a lineup is by group. In **Library → Live TV → Groups**:

- **Enable group channels** or **Disable group channels** switches a whole group on or off.
- **Auto Enable New Channels** on a group enables channels the provider adds to it later. *(v0.13.4+)* It matches on the provider's group name, so it keeps working after you rename the group.
- **Renaming a group or category** is safe. *(v0.14.1+)* Clear its name to go back to the provider's, and pick lists such as a playlist's processing filters show both, as `Your name (provider: Provider name)`.

VOD groups and series categories work the same way.

:::tip The Easy Editor
**Library → Easy Editor** puts it all on one screen: pick a playlist, switch between **Live** and **VOD**, and the groups are listed on the left with the selected group's channels on the right. Enable, edit, and sort both, and drag channels onto another group to move them.
:::

## Edit a channel

Open a channel to change it. It opens in a panel beside the list, so you keep your place, and **Open full page** shows it on its own page. Leave a field empty to keep the provider's value.

| Field | Use it to |
|---|---|
| **Title**, **Name** | Rename the channel. The title is what players show. |
| **Channel No.** | Set the channel number. *(v0.13.4+)* Over-the-air sub-channels like `5.1` work too, and are kept when a provider sends them in `tvg-chno`. The Xtream API reports only the whole number (`5`), since Xtream players expect an integer. |
| **Group** | Move it to another group. |
| **Logo Override** | Use a different logo. Enter its URL, **Upload** an image, or choose **Browse Library** to pick one you've uploaded before. |
| **URL Override** | Play a different stream URL. |
| **EPG Channel** | Choose its guide data by hand. See [EPGs](epg-setup#map-guide-data-to-channels). |
| **Time Shift** | How many hours of [catch-up](#catch-up) the channel has. `0` turns catch-up off for it. |
| **EPG Shift** | Move the channel's guide earlier or later by a number of hours, when the provider's guide times are off. *(v0.13.5+)* It applies to the Xtream API guide too, not only the XMLTV file. |
| **Failover Channels** | Other channels to try, in order, when this one fails. Failover needs the [proxy](../proxy/failover.md). |
| **TVG Type** | Override the channel's stream type. See [Stream type](#stream-type). |

The **Play** button on each row opens the in-app player, which is handy for checking a stream before your players see it. When a stream has more than one audio track, or has subtitles, the player shows a menu to choose them.

*(v0.14.9+)* To keep large tables fast, the **Live Channels** and **VOD Channels** tables hide some rarely used editable columns by default, such as **ID**, **Title**, **URL**, **Time Shift**, **EPG Shift**, **Preferred Icon**, and the merge, probe, and EPG mapping toggles. Turn them back on from the table's column toggle. Column choices you saved before keep working.

To add a stream your provider doesn't have, choose **Create Custom Channel** on a Custom Playlist's **Channels** tab, or create one in **Library → Live TV** and assign it to a playlist.

## Change many at once

Select rows, then open **Bulk channel actions** (or **Bulk VOD actions**, **Bulk series actions**). To act on more than one page, tick a row and choose **Select all** in the bar above the table. It takes every row matching your current tab, search, and filters, and you can untick the ones to leave out.

The actions are grouped by what they change:

| Section | Includes |
|---|---|
| **Playlist & Groups** | **Add to Custom Playlist**, **Move to Group**, **Renumber Channels** |
| **Logo** | Choose channel or EPG logos, set a logo override, refresh cached logos |
| **EPG** | **Map EPG to selected**, **Undo EPG Map**, turn EPG mapping on or off, set an [AED profile](../advanced/advanced-epg-dummies.md), **Set Timeshift**, **Set EPG shift**, *(v0.14.8+)* **Set TVG ID** |
| **Find & Replace** | Rename with plain text or regex, and **Undo Find & Replace** |
| **Streaming** | **Set Stream Profile** for transcoding, *(v0.14.8+)* **Set TVG Type**, turn merging on or off, **Add as failover** |
| **Probing** | Turn [stream probing](../advanced/stream-probing.md) on or off, or **Probe Streams** now |
| **Enable / Disable** | **Enable selected**, **Disable selected** |

**Set TVG ID** and **Set TVG Type** set the override on every selected channel. Leave the value empty to clear it and go back to the provider's. *(v0.14.8+)* Bulk actions run on just the selected IDs, so selecting every channel in a very large playlist no longer slows the page down or runs out of memory.

To make the same change after every sync, set it up in the source instead: **Find & Replace Rules**, **Auto Enable/Disable Rules**, and **Sort Alpha Configs** under its [Processing tab](playlists#processing).

## Stream type

*(v0.14.8+)* Each sync saves the stream type your provider sends: `tvg-type` in an M3U playlist, or `stream_type` from an Xtream provider (for example `live`, `created_live`, or `radio_streams`). Your **TVG Type** override, if you set one, takes priority over it.

| Output | What players get |
|---|---|
| **Xtream API** | The type as `stream_type` for live channels, when it's `live`, `created_live`, or `radio_streams`. Anything else is sent as `live`, since players can use `stream_type` to build the stream address. |
| **M3U** | The type as `tvg-type`, when the playlist's **Enable TVG Type Output** is on. Xtream values are changed to their M3U names (`movie` to `movies`, `series` to `tvshows`, `created_live` to `live`). With no type, live channels get `live` and VOD gets `movies`. |

The type is empty until the playlist's first sync after updating, so players get `live` (or `movies`) until then.

## Catch-up

Catch-up (also called timeshift or replay) lets players watch programmes that already aired, on channels your provider records.

M3U Editor picks it up from your provider on each sync:

- **Xtream playlists:** channels the provider marks as having an archive get catch-up, with the provider's archive length.
- **M3U playlists:** from the `catchup` and `catchup-source` attributes, with the archive length from `catchup-days`, then `tvg-rec`, then `timeshift`, all in days (the order Kodi uses). *(v0.13.5+)* Every `catchup` mode Kodi IPTV Simple supports works (`default`, `append`, `shift`, `flussonic`, and `xc`), so plain M3U providers like EPGenius have working catch-up. `tvg-shift` is the guide offset, not catch-up.

Your players reach catch-up through M3U Editor, not the provider, so it works with the proxy, failover, and your logins. The Xtream API reports each channel's archive, and *(v0.13.5+)* the M3U output uses the form Kodi IPTV Simple, TiviMate, and IPTVnator all understand (`catchup="default"`, with `catchup-days` in days).

| To | Do this |
|---|---|
| Make replays line up with the guide | Set the playlist's **Provider Timezone** (**Output** tab). **Get from playlist status** fills it in. |
| Change a channel's archive length | Edit its **Time Shift**, or use **Set Timeshift** on a selection. `0` turns catch-up off. |
| Borrow catch-up from another channel | *(v0.14.6+)* Set **Catchup Channel** on the channel's edit form, for example to give an FHD channel without catch-up the replays of its HD version. Live playback still uses the channel's own stream; only catch-up comes from the linked channel. You can pick any of your live channels that has catch-up, and the link takes priority over the **Catchup Source** and catch-up failovers. If the channel has no archive length of its own, it uses the linked channel's. |
| Hide catch-up from players | Turn on **Disable catch-up** in the playlist's **Output** tab, for providers whose catch-up doesn't work. |
| Change the length reported when the provider gives none | Set `DEFAULT_EPG_CATCHUP_DAYS` (default `7`). See [Environment Variables](../advanced/environment-variables.md). |

In [M3U TV](../m3u-tv/guide-and-playback.md#catchup-replay), past programmes on these channels show **REPLAY**.

## Groups and categories

Groups can be sorted (**Sort Alpha**), renumbered (**Renumber This Group**), given a transcoding profile (**Set Stream Profile**), or given an [AED profile](../advanced/advanced-epg-dummies.md) for placeholder guide data.

To put the groups or categories themselves in your own order, choose **Sort** on their list and drag the rows. With **Group Auto Sort** on, the provider's groups follow the provider's order and can't be dragged, but your own can.

To put a group's channels in your own order, open the group and choose **Sort**, then drag the rows. *(v0.14.8+)* Large groups stay split into pages while you sort, and each page keeps its place: dragging rows on one page swaps their positions without moving channels on other pages.

A **merged group** combines several groups into one, for example three regional sports groups into "Sports". The channels stay in their own groups in M3U Editor, but players see them under the merged name. Choose **New Merged Group** on the Groups list, then **Manage Groups** on its row to pick the groups it combines. Series categories work the same way with **New Merged Category**. A merged group can only combine groups from one playlist.

## Movies and series

Movies and series need a little more setup than live channels, because their details (plot, cast, posters, and episode lists) are fetched separately.

| Action | What it does |
|---|---|
| **Fetch Provider Metadata** | Gets details and, for series, the episode list from your provider. Xtream players fetch these on demand when someone opens a series, but `.strm` files and series in the M3U output need them fetched first. |
| **Fetch TMDB Metadata** | Looks up TMDB IDs, ratings, and artwork. Needed for [media server sources](playlists#media-server-sources), [Dynamic Groups](../integrations/tmdb_integration.md#dynamic-groups), and caching. See [TMDB Integration](../integrations/tmdb_integration.md). |
| **Sync .strm files** | Writes [`.strm` files](../advanced/strm-files.md) so a media server can add them to its library. |
| **Cache Now** | Downloads the file so it plays from your server. See [Cached Content](../advanced/cached-content.md). |

Both fetches only include **enabled** items. To run them after every sync, turn on **Fetch metadata** under the playlist's **VOD Processing** and **Series Processing**.

Movies and series reach players through the Xtream API. To include them in the M3U file too, turn on **Include VOD in M3U output** and **Include series in M3U output** in the same sections.
