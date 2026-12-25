---
sidebar_position: 9
description: Find channels whose streams no longer work, and disable them automatically after each sync.
tags:
  - Advanced
  - Channels
  - Reliability
title: Channel Scrubbers
---

# Channel Scrubbers

Providers often keep channels in their lists long after the streams stop working. A channel scrubber checks every channel's stream, and disables the dead ones so they don't clutter your players.

## Create a scrubber

Go to **System → Automation → Channel Scrubbers** and choose **New channel scrubber**. Pick the **Playlist**, then:

| Setting | Default | What it does |
|---|---|---|
| **Recurring** | Off | Run again after every sync of the playlist. |
| **Check Method** | HTTP | **HTTP** sends a quick request to each stream. Fast, but some providers reject it, so working channels can look dead. **FFprobe** opens each stream and checks it plays. Much more accurate, but much slower. |
| **Parallel processing** | Off | Check several streams at once. Much faster; how many is set by **Max concurrent requests** in **Settings → Sync Options**. |
| **Probe timeout (seconds)** | 10 | How long to wait for each stream before calling it dead. |
| **Channels to check** | Enabled channels | Which channels to check. See [below](#choose-which-channels-to-check). |
| **Include VOD** | Off | Check movies as well as live channels. |
| **Disable dead channels** | On | Disable channels that don't respond. |
| **Re-enable live channels** | Off | Enable disabled channels that turn out to work. Shown when **Channels to check** includes disabled channels. Keep it off when [Auto-Merge](auto-merge-channels) decides which channel of a failover is visible. |
| **Keep failover channels hidden** | On | Don't re-enable channels that Auto-Merge disabled as failovers. Shown for the same choices. |
| **Save stream stats** | Off | **FFprobe** only. Save the resolution, codecs, and bitrate found by the check, without opening extra connections. See [below](#save-stream-stats). |
| **Rebuild failovers after scan** | Off | Run the playlist's auto-merge after the scan, so failover chains skip dead channels. |

Save, and choose **Run Now**. The list shows how many channels were checked and how many were dead, and each run's results are logged on the scrubber.

:::tip Mind your connection limit
Each check opens a connection to your provider, like a viewer would. If your provider limits connections, run scrubbers when nobody is watching, and keep **Max concurrent requests** low.
:::

## Choose which channels to check

| Channels to check | What it checks |
|---|---|
| **Enabled channels** | The channels your players see. This is the default. |
| **Enabled channels and failovers** | Enabled channels plus both sides of every failover, including backups that are disabled. Other disabled channels are skipped. |
| **All channels** | Everything, including every disabled channel. This means many more connections to your provider. |

With **Enabled channels and failovers**, a channel that's found dead is checked again on each run until it works. That way a backup that comes back is noticed, even though it was disabled. Only channels found dead after you pick this option are retried.

If there are channels you no longer want retried, open the scrubber and choose **Reset recovery retries**. It clears the channels found dead so far. Enabled channels and failovers are still checked.

:::note
This replaces the **Scan all channels (including disabled)** switch from 0.x and earlier 1.x alphas.
:::

## Save stream stats

With **Check Method** set to **FFprobe**, turn on **Save stream stats** to keep what each check learns about a live channel: its resolution, codecs, and bitrate. [Rule-based transcoding](../proxy/transcoding.md#adaptive-profiles) and [choosing merge masters](auto-merge-channels#choosing-the-master) can then use them.

Only channels with probing turned on are saved, and a check that didn't get complete details is skipped. A channel that has never been [probed](stream-probing) still counts as unprobed, so automatic probing still picks it up.

Scrubbers need the **Use Scrubber** permission, which admins have. To check stream quality instead (resolution, codecs), see [Stream Probing](stream-probing).
