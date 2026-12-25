---
sidebar_position: 2
title: Guide and Playback
description: The M3U TV programme guide and its preview player, catchup replay, Multiview, the player and its remote buttons, the floating player, background audio, DVR recordings, favorites, CarPlay and Android Auto, trailers, refresh-rate matching, sorting, and cache clearing
tags:
  - M3U TV
  - EPG
  - Playback
---

# Guide and Playback

This page covers the parts of M3U TV you use every day: the programme guide, catchup replay, Multiview, and the player. Every setting mentioned here is listed in [Settings](settings).

## Programme Guide

*(v1.2.1+)* The Live TV timeline guide is built for D-pad remotes. A cursor moves through the grid instead of focus jumping between hundreds of programme blocks.

| Button | What it does |
|---|---|
| **Left / Right** | Step through a channel's programmes. Left of the first programme goes to the channel, then to the sidebar. Right past the last programme moves to the next day. |
| **Up / Down** | Move between channels at the same time. On a live programme the cursor follows "now", so stepping down stays on what's live. |
| **CH+ / CH-** or **Page Up / Page Down** | Page through channels |
| **OK** | Play a live programme, replay a past one (catchup), or open options for an upcoming one |
| **Hold OK** | Open options for any programme |
| **Back** | From a programme, return to its channel. From the channel, go to the sidebar. |

On a TV or desktop screen, a preview panel above the grid shows the selected programme's artwork, a **LIVE** or **REPLAY** tag, the time range and time left (or when it starts), the episode, category, rating and year chips (**NEW**, **PREMIERE**, **REPEAT**), the recording state, and the description. Phones and tablets get their own layout.

*(v1.2.2+)* On desktop, the arrow keys work in the guide too. *(v1.4.0+)* A scrollbar on the right of the guide can be dragged to move through the channels with a mouse.

*(v1.4.0+)* When a channel's guide data only covers part of the day, the gaps show as **No EPG data** blocks, split on the hour, so the cursor can still move across the whole row. Selecting one plays the channel live.

### Preview playback

*(v1.2.3+)* The preview panel can play the channel you're on, so you can check what's showing without leaving the guide. Turn it on with **Settings → Appearance → Guide preview playback**:

| Mode | How it works |
|---|---|
| **Off** (default) | The panel shows artwork only. |
| **Play after pausing** | Rest on a live programme and it starts playing in the panel, after the **Preview delay** (5 seconds by default). |
| **Press OK to preview** | OK starts the channel in the panel. OK again on the same channel opens the full-screen player. |

Preview playback is available on TVs and desktop, not on phones, tablets, or the web app.

:::tip More guide details with a newer editor
The extra details (episode numbers, badges, ratings) come from M3U Editor v0.13.1 or later. With an older editor, the guide still works but shows less.
:::

## Catchup (Replay)

When your provider supports catchup, past programmes in the guide show **REPLAY** and play with **Watch replay**.

*(v1.2.2+)* Seeking in a replay works across the whole programme:

- The scrub bar uses the programme's real start and end from the guide, so it always shows and has the right length, even when the stream is transcoded or the provider doesn't support seeking.
- Long jumps reopen the replay at the target minute. Providers only accept whole-minute start times, so a jump can land up to 59 seconds before the target, never after.
- Short skips inside what's already buffered seek in place, without a new request.
- On mpv (Apple devices, desktop, and the Android fallback), opening a replay now takes one request to the provider instead of three, which makes jumps noticeably faster on slow providers.

When you stop or leave a stream, the app tells M3U Editor right away so the proxy connection is released. This keeps playlists with a one-connection limit from returning "too many connections" when you switch quickly.

## Multiview

Watch up to nine live channels at once. In Live TV, hold OK on a channel and choose **Add to Multiview**, then open **Multiview** from the Live TV screen once it has a channel. *(v1.2.5+)* You can add a game from the [Sports](sports#watch-a-game) screen the same way.

- Only one tile plays sound. Moving between tiles moves the sound with you, and OK makes a tile the sound source.
- Hold OK on a tile for its menu: *(v1.5.0+)* **Mute** every tile until you choose **Unmute**, **Move** it, **Make Featured** (shown larger, with three channels or fewer), **Picture-in-Picture** (with exactly two), **Open Fullscreen** in the normal player, or **Remove from Multiview**.
- **Manage Multiview** removes channels or clears them all.
- *(v1.4.0+)* The title bar and channel names fade out after 5 seconds, so the tiles get the whole screen. Any button press, tap, or mouse movement brings them back.
- *(v1.4.0+)* The screen stays awake while Multiview is open, so the screensaver no longer starts over it (this mostly affected Apple TV).

Multiview works everywhere except the web app. Each tile is a separate stream, so keep within your provider's connection limit.

## The Player

### Remote buttons

*(v1.2.0+)* During playback, dedicated remote buttons work alongside the D-pad:

| Button | Live TV | Movies and series |
|---|---|---|
| **Channel up / down** | Next or previous channel | (no effect) |
| **Fast forward / Rewind**, **Skip forward / back** | (no effect) | Seek 10 seconds |
| **Next / Previous** *(v1.3.0+)* | Next or previous channel | Seek forward or back, like fast forward and rewind |
| **Play**, **Pause**, **Play/Pause** *(v1.3.0+)* | Play or pause | Play or pause |
| **Stop** *(v1.3.0+)* | Close the player | Close the player |

**Play** only plays and **Pause** only pauses, so pressing one twice never flips playback back. Holding **Play/Pause** toggles once.

### Change channel with Up and Down

*(v1.5.0+ on TV and desktop)* If your remote has no channel buttons, like the Fire TV remote, Up and Down can change channel instead. Choose **Change channel (Up for next)** or **Change channel (Down for next)** under **Settings → Playback → Up and Down on live TV**.

It works on live TV while the controls are hidden. The new channel opens without the controls, and a card shows its name and what's on for a few seconds, so you can keep pressing to move through the list. Any other button brings up the controls as usual.

### On-screen details

- *(v1.2.3+)* The player shows the current time, and **Ends at** with the time the movie, episode, or live programme finishes.
- *(v1.2.4+)* While watching a series, an **Episodes** button opens a drawer to jump to another episode or season without leaving the player.
- **Skip Intro** and **Skip Credits** appear on movies and episodes that [TheIntroDB](https://theintrodb.org) has timestamps for, and **Up next** offers the next episode as the credits start. *(v1.2.3+)* To turn this off, go to **Settings → Integrations → TheIntroDB**.
- In [DVR](../integrations/dvr_integration.md) recordings with commercial detection, marked breaks are skipped automatically. Turn off **Settings → Playback → Auto-skip commercials** to get a **Skip commercial** button instead.
- *(v1.2.3+)* Movies and series played with a [transcoding profile](../proxy/transcoding.md) can't be seeked, so the player hides the seek bar and shows **Seeking isn't available while transcoding**. The direct proxy, catchup, and live TV are not affected. To seek, choose **Direct (no transcoding)** under **Settings → Playback**.
- *(v1.3.1+)* To open streams on just the picture, turn on **Settings → Playback → Hide player overlay on start**. Any button press or tap still brings the controls up.

### Floating player

*(v1.4.0+ on TV, desktop, and the web app)* **Minimize** (the picture-in-picture icon at the end of the player's controls) shrinks the video to a small window in the bottom-right corner. It keeps playing while you browse the rest of the app. To make Back do this instead of stopping playback, turn on **Settings → Playback → Back minimizes the player**.

| To | On a TV | With a mouse or touch |
|---|---|---|
| Go back to full screen | Select **Now Playing** in the sidebar, or press Back until there's nothing left to go back through | Click or tap the window, then **Expand** |
| Stop | Hold OK on **Now Playing**, then **Close**, or press the remote's **Stop** button | Click or tap the window, then **Close** |

Holding on the window (or right-clicking it) opens the same **Expand** and **Close** menu. Playing something else brings the player back to full screen with the new title.

While the player floats, the guide's preview player is turned off, Up Next isn't offered (an episode that ends just closes), and opening Multiview stops it. iPhones, iPads, and Android phones and tablets use the system's picture-in-picture instead (see below).

### Audio and subtitle sync

*(v1.3.0+)* When the sound or subtitles are out of step with the picture, open **Audio** or **Subtitles** in the player and choose **Audio sync** or **Subtitle sync** at the bottom of the list. Holding OK on the button opens it directly.

A bar appears across the top while the video keeps playing, so you can see and hear the change as you make it:

- **+** delays the audio or subtitles, **-** plays them earlier. Audio moves in steps of 10 ms or 100 ms, subtitles in 50 ms or 1 s, up to a minute either way.
- **Reset** goes back to 0, and **Done** or Back closes the bar.

The offset is saved on the device for that channel, movie, or series (every episode shares one), so a stream that's always out of step stays fixed. It works with both of the Android players and with mpv everywhere else, but not in the web app.

### Subtitle style

*(v1.5.0+)* To change how subtitles look, open **Subtitles** in the player and choose **Subtitle style**. A panel opens over the video, so you see each change on the real subtitles. The same panel is under **Settings → Playback**, with a sample to preview on.

You can set the size, text color and opacity, weight, edge (**Outline**, **Drop shadow**, or **None**), background, and how far above the bottom they sit. The position can't be changed in the web app. **Reset** goes back to the player's own look.

The style is saved on the device. It applies to text subtitles; styled ones (ASS) keep their own look and only take the size.

### Closed captions on over-the-air channels

*(v1.3.1+ on Android TV and Android)* Some over-the-air broadcasters send closed captions in every frame but leave out the marker that tells players they're there, so their channels never offered captions. M3U TV now looks for captions on those MPEG-2 channels anyway, so they show up in the **Subtitles** menu. Channels that already had captions, and H.264 or HEVC streams, aren't affected.

### Audio and subtitle tracks in the web app

*(v1.5.0+)* The web app's player can switch audio and subtitle tracks too. HLS streams offer both, and MKV files offer their audio tracks. Subtitles inside an MKV, and tracks in MPEG-TS streams (most live channels), aren't available in a browser yet.

### Picture-in-picture and background audio

On phones and tablets, leaving the app doesn't have to stop what you're watching:

- **Picture-in-picture** *(v1.2.4+ on Android, v1.3.0+ on iPhone and iPad)*: press Home or switch apps while a video plays and it shrinks into a small floating window. Tap the window to return to M3U TV.
- **Background audio** *(v1.3.0+)*: close the floating window or lock the screen and the sound keeps playing, with controls on the lock screen and in the notification shade (Control Center on iPhone and iPad). On live TV, next and previous change channel. It's on by default, under **Settings → Playback → Background audio**. Off, leaving the player pauses it, and playback picks up again when you come back.

Pause live TV for more than 30 seconds and **Play** picks up at the live point instead of where you paused. After 5 minutes paused, the stream is stopped so it doesn't hold one of your provider's connections, and **Play** starts it again.

## DVR recordings

*(v1.4.0+ with M3U Editor v0.14.7+)* [DVR](../integrations/dvr_integration.md) recordings remember where you stopped, on the editor, and offer to pick up there. A recording that's still in progress can be watched while it records:

- Opening it asks where to start: **Start from Beginning**, **Watch Live** (the newest part recorded), or **Resume** from where you left off.
- The scrub bar grows as the recording does. Seeking stops just short of the live end, where the newest part may not be ready yet.
- When the recording finishes, the player waits while it's processed (**Finishing recording…**), then carries on from the same spot in the finished file.

Recordings don't appear in Continue Watching. Resume them from the **Recordings** screen.

## Favorites

Long-press (or hold OK on) a channel, movie, or series to add it to your favorites. *(v1.4.0+)* Movie and series pages also have a **Favorite** button (**Remove favorite** once added), and search results can be favorited the same way, showing the same favorite badge as everywhere else.

## In the car

*(v1.3.0+)* M3U TV works with **CarPlay** on iPhone and **Android Auto** on Android phones. Cars only allow audio from apps like this one, so channels play as sound with the channel's logo and what's on.

Sign in on the phone first. Then open M3U TV on the car's screen:

| Tab | What it lists |
|---|---|
| **Favorites** | Your favorite live channels, the same ones as on the phone |
| **Live TV** | Your Live TV categories, then each one's channels |

Pick a channel and it plays, even with the phone locked. The car's player shows the channel and what's on now, with play, pause, and next and previous channel through the list you picked it from.

The car and the phone share one player:

- **Open the app on the phone** while a channel plays in the car, and it carries on in the full-screen player there.
- **Pick a channel in the car** while the app is open on the phone, and it opens in the phone's player.
- Whatever plays on the phone shows on the car's screen, and the car's controls work for it.

Android Auto needs the app from Google Play, since it only lists apps installed from there unless you allow unknown sources in Android Auto's developer settings.

### Full screen on desktop

*(v1.2.3+)* On Mac, Windows, and Linux, press **F11** to go full screen, or use the full-screen button next to the volume slider. On Windows and Linux, **Alt+Enter** works too, and on a Mac the green window button and **Ctrl+Cmd+F** stay in sync with it. *(v1.3.1+)* **Escape** always goes back, in full screen too, so keyboard navigation works the same either way. Use **F11** (or **Alt+Enter**) to leave full screen. Before v1.3.1, Escape left full screen first.

## Trailers

*(v1.2.3+)* Movie and series pages have a **Trailer** button when a YouTube trailer is known. With M3U Editor v0.13.5 or later, a season with its own trailer gets its own button too, like **Season 2 Trailer**. Trailers come from your provider or [TMDB](../integrations/tmdb_integration.md).

Trailers open outside M3U TV: in the YouTube app where it's installed, otherwise in the browser. On a TV that can't open the link, a QR code appears so you can watch it on your phone.

## Refresh-rate Matching

**Settings → Playback → Match display refresh rate** switches the display to the video's frame rate when playback starts, so 24p films and 50 Hz broadcasts play without judder. It's available on Android TV and Android, Apple TV, and Windows. It's off by default, except on Apple TV.

Refresh-rate matching *(v1.2.0+ on Android TV, improved in v1.2.2)* prefers clean multiples of the video's frame rate and matches NTSC rates (23.976, 29.97, 59.94) exactly. On Apple TV, v1.2.2 also fixes HDMI mode flapping, and *(v1.2.3+)* MKV files that don't declare a frame rate are matched too.

*(v1.3.1+ on Android TV and Windows)* 25 and 30 fps video, which covers most live broadcasts, now switches to 50 or 60 Hz rather than 25 or 30 Hz. Each frame is shown twice, so there's no judder, and the menus and subtitles stay smooth. A display already at a clean multiple, such as 120 Hz, stays there, and 29.97 fps video picks 59.94 Hz over 60 Hz when the display has it.

The screen can briefly flash or go blank while it switches. On Windows, a short blank screen before playback is the display changing mode.

## Sorting

On the Movies and Series screens, **Sort By** orders titles by the provider's order, rating, or release date. *(v1.2.5+)* **Title (A-Z)** and **Title (Z-A)** sort them by name. *(v1.2.3+)* Movies can also sort by **Recently Added**, and series by **Recently Updated**. With M3U Editor v0.13.5 or later, Recently Added uses the date your provider or media server added the title, not the date M3U Editor imported it.

*(v1.2.2+)* On Live TV, Movies, and Series, **Favorites First** (on by default) keeps your favorites at the top of whatever sort you pick. Each screen remembers its own sort when **Filter Persistence** is on in [Settings](settings#filters).

## Clearing the Cache

*(v1.2.5+)* **Settings → Storage** shows what M3U TV keeps on the device and clears each part on its own:

| Option | Clears |
|---|---|
| A playlist | Its channels, movies, series, and guide. The active playlist downloads again right away, and any other the next time you switch to it. |
| **Guide data** | The active playlist's guide. The current guide stays visible while it reloads. |
| **Artwork cache** | Posters and logos. They reload as you browse. |
| **Clear everything** | Your other playlists' stored content and all artwork. The active playlist's channels, movies, series, and guide download again. |

In v1.2.0 to v1.2.4, **Clear & Refresh** under **Settings → Playback → Content Cache** did this instead. See [Storage](settings#storage) for every option.

## Related

- [Settings](./settings.md) - every M3U TV setting
- [Logs & Diagnostics](./logs-diagnostics.md) - collect and send logs when something isn't working
- [Continue Watching](./continue-watching.md)
- [EPG Setup](../resources/epg-setup.md) - guide data on the editor side
