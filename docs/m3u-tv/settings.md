---
sidebar_position: 1.5
title: Settings
description: Every setting in M3U TV, where to find it, its default, and which devices show it.
tags:
  - M3U TV
  - Settings
  - Reference
---

# Settings

M3U TV keeps its settings on each device, so a TV and a phone signed in with the same login can be set up differently. Open **Settings** from the sidebar. This page goes through it in order.

Some settings only appear where they do something. For example, there's no **Navigation sound** on a phone, because the click only plays when you move with a remote or keyboard. The **Shown on** column says where each one appears.

:::tip Settings that live in M3U Editor
What a login can use (the proxy, transcoding, DVR, requests, AIOStreams) is decided in M3U Editor, on the login's [Playlist Auth](../resources/playlist-auth.md#what-a-login-can-use). If a setting below is missing, check there first.

*(v1.3.0+)* M3U Editor can also set many of the settings below with a [Settings Profile](tv-profiles). A setting with a lock next to it is set by your server and can't be changed in the app.
:::

## General

| Section | Setting | What it does |
|---|---|---|
| **Language & Region** | **Language** | The app's language: **System language** (the default), English, German, Spanish, French, or Chinese (Simplified). |
| **App** | Version | The installed version, and whether an update is available. *(v1.4.0+)* On Android installs from the GitHub APK (or the Downloader code), **Install update** downloads and installs the new version in the app. See [Get it](overview#get-it). |
| | **Logs & Diagnostics** | Device details and this session's logs, with **Upload to server**. See [Logs and Diagnostics](logs-diagnostics). |
| | **Show playback diagnostics** | *(v1.3.0+)* Off by default. Shows the active player and why it switched in the player's controls, for troubleshooting. See [Logs and Diagnostics](logs-diagnostics#playback-diagnostics). |
| **Connection** | Status | The server you're connected to, its **Source**, **Server Timezone**, and the **Last error** if there was one. **Retry connection** and **Edit server settings** are here too. |

## Appearance

### Layout

| Setting | Default | Shown on | What it does |
|---|---|---|---|
| **Default start page** | Home | All | The screen the app opens on: Home, Search, Live TV, Movies, or Series. *(v1.2.5+)* Also [Sports](sports). If the screen you pick isn't available for this login, the app opens on Home. |
| **Home screen** | Simplified (*v1.3.0+* Spotlight) | TV, desktop | **Spotlight** adds a large hero above the Home rows. It shows the backdrop, title, and details of whatever you're focused on, and the rows dock beneath it as you move. For a live channel, the hero uses the current programme's artwork from the guide. Phones and tablets have **Home spotlight** instead. |
| **Home spotlight** | Off | Phones, tablets | *(v1.4.0+)* A carousel at the top of Home: up to three titles from Continue Watching, then your newest movies and series. It moves on every 8 seconds, or swipe. **Resume** or **More info** opens the title. |
| **Live TV layout** | List | All | How Live TV opens: **List**, **Grid**, or **Timeline** (the programme guide). |
| **Live TV channels column** | Logo Only | All | What the guide's channel column shows: **Logo + Title**, **Logo Only**, or **Title Only**. |
| **EPG starts at** | Current time | All | Where the guide scrolls to when it opens: now, or **Prime time** (8 PM). |
| **Guide preview playback** | Off | TV, desktop (not web) | Play the selected channel in the guide's preview panel. **Play after pausing** starts it once you rest on a live programme. **Press OK to preview** starts it on the first OK, and a second OK opens the full-screen player. **Off** shows artwork only. |
| **Preview delay** | 5 seconds | With **Play after pausing** | How long to rest on a programme before the preview starts: 2, 3, 5, 8, or 10 seconds. |
| **Guide sync progress** | Compact | All | *(v1.4.0+)* How the app shows the program guide loading in the background on Xtream playlists. **Compact** shows a thin bar along the top on phones and tablets, or a small pill in the corner on TV and desktop. **Full notification** shows a toast until it finishes (swipe or tap it to shrink it). **Off** shows nothing; the guide still loads. |

### Navigation & Home

*(v1.2.5+)* **Navigation & Home**, under **Layout**, lets you clean up the app. It lists your sections (Live TV, Movies, Series, and so on), with two switches for each:

- **Nav** shows the section in the sidebar or bottom bar.
- **Home** shows its row on Home.

The two are separate, so you can take a section out of the nav and still reach it from its Home row. The order applies to both. With a remote, press OK on a row to pick it up, move it with Up and Down, and press OK to drop it, or Back to cancel. On a touchscreen, drag a row by its handle. **Reset to default** restores the original order and switches.

Home and Search stay at the top, Notifications and Settings stay at the bottom, and Continue Watching stays first on Home. AIOStreams and Requests have no Home row until you turn one on.

*(v1.3.0+)* M3U Editor can also lay this out for your playlist with a [Home Screen](tv-home-screens), including extra rows under a section, each with its own **Home** switch. If it's locked, the page shows a lock and can't be changed.

### Display

| Setting | Default | Shown on | What it does |
|---|---|---|---|
| **Navigation sound** | On | TV, desktop | A click sound when you move focus with the remote or keyboard. |
| **Optimize for** | Quality | All | **Quality** loads sharper images and uses more memory. **Speed** loads faster with lower-quality images, which helps on low-memory TV boxes. |
| **Display size** | Very Large on TV, Normal elsewhere | All | Text and layout size: **Very Small**, **Small**, **Normal**, **Large**, or **Very Large**. |
| **Color theme** | M3U TV | All | *(v1.4.0+)* The app's colors and icon style. See [Color theme](#color-theme). |

#### Color theme

*(v1.4.0+)* **Color theme** opens a preview of the app beside a set of presets. Selecting one applies it right away, so you can compare them before leaving the page.

| Preset | Look |
|---|---|
| **M3U TV** (default) | The original indigo and rose |
| **M3U Editor** | M3U Editor's indigo-to-rose gradient, with outlined icons |
| **M3U Proxy** | M3U Proxy's green, with rounded icons |
| **OLED Black** | The M3U TV colors on a pure black background |
| **Dracula** | The Dracula palette's purple and pink, with rounded icons |
| **Cyberpunk** | Yellow and turquoise on a neon background, with sharp icons |

### Android TV home screen

*(v1.4.0+ on Android TV)* M3U TV can add rows to the Android TV home screen. Each one is on by default, and the rows stay up to date while the app is closed.

| Setting | What it does |
|---|---|
| **Continue Watching** | Your [Continue Watching](continue-watching), Up Next episodes included, as an M3U TV row and in the home screen's **Watch Next** row, with progress bars. |
| **On Now channel** | Your Live TV channels and what's on them, in your Live TV sort order. |
| **Sports channel** | Today's games that your channels carry, as Home's [Sports](sports) row lists them. |

Picking a card opens M3U TV and plays it: a channel starts, and a movie or episode resumes where you left off. Some launchers only show a new app row after you allow it, usually under **Customize channels** at the bottom of the home screen.

### Filters

**Filter Persistence** (off by default, *v1.3.0+* on) remembers each screen's sort and filters between visits, including the **Favorites First** switch. Off, they reset each time you open the screen.

## Playback

### Player

| Setting | Default | Shown on | What it does |
|---|---|---|---|
| **Movies and series player** | Try ExoPlayer first | Android TV and Android | *(v1.3.0+)* **Try ExoPlayer first** starts movies, episodes, and catch-up with ExoPlayer, and switches to mpv if ExoPlayer can't play them. **Use mpv** starts them with mpv instead, which can help with a title that stops or stutters on ExoPlayer. Live TV always starts with ExoPlayer. |
| **HDR mode** | On | Windows, Linux | Let HDR videos switch the display into HDR mode. |
| **Match display refresh rate** | Off (on for Apple TV) | Android TV and Android, Apple TV, Windows | Switch the display to the video's frame rate when playback starts, so 24p films and 50 Hz broadcasts play without judder. The screen can briefly flash or go blank while it switches. See [Guide and Playback](guide-and-playback#refresh-rate-matching). |
| **Deinterlace video** | Off | Everything except Android | Smooth out comb lines on interlaced channels (such as 1080i and 576i). Uses more CPU. |
| **Surround sound (HDMI 5.1)** | Off | Mac | *(v1.5.0+)* Send up to 5.1 channels to a surround receiver connected over HDMI. Applies from the next stream you play. |
| **Dolby Digital and DTS passthrough** | Off | Mac, with surround sound on | *(v1.5.0+)* Send Dolby Digital and DTS to the receiver undecoded. The receiver then controls the volume. Turn it off if you hear no sound. |
| **Hide player overlay on start** | Off | All | *(v1.3.1+)* Open streams on just the picture, without the controls and channel info. Press any button or tap the screen to show them. |
| **Back minimizes the player** | Off | TV, desktop, web | *(v1.4.0+)* Back shrinks playback to the [floating player](guide-and-playback#floating-player) so you can keep browsing, instead of stopping it. Close the floating player to stop. |
| **Subtitle style** | The player's own look | All | *(v1.5.0+)* Change how subtitles look, with a preview. See [Subtitle style](guide-and-playback#subtitle-style). |
| **Up and Down on live TV** | Show the controls | TV, desktop | *(v1.5.0+)* What Up and Down do on live TV while the controls are hidden: **Show the controls**, **Change channel (Up for next)**, or **Change channel (Down for next)**. See [Change channel with Up and Down](guide-and-playback#change-channel-with-up-and-down). |
| **Background audio** | On | iPhone, iPad, Android phones and tablets | *(v1.3.0+)* Keep the sound playing when you leave the app or lock the screen, with controls on the lock screen and in notifications. Off, leaving the player pauses it. See [Picture-in-picture and background audio](guide-and-playback#picture-in-picture-and-background-audio). |

### Streaming and DVR

| Section | Setting | Default | What it does |
|---|---|---|---|
| **Streaming** | **Proxy Playback** | Off | Stream through [M3U Proxy](../proxy/overview.md) on this device. Shown only when the login is allowed to use the proxy. If the playlist forces the proxy, this says so and can't be turned off. |
| | **Live transcoding profile**, **VOD & Series transcoding profile** | Default | With the proxy on, pick a [transcoding profile](../proxy/transcoding.md) for this device. **Default** uses the playlist's profile, and **Direct (no transcoding)** uses the proxy without transcoding. Only the profiles the login may use are listed. |
| **DVR** | **Auto-skip commercials** | On | In [DVR](../integrations/dvr_integration.md) recordings with commercial detection, skip marked breaks automatically. Off, the player offers **Skip commercial** instead. |

## Storage

*(v1.2.5+)* What M3U TV keeps on this device, with a way to clear each part. The summary at the top shows the **Total**, the space your **Playlists** take (each one's channels, movies, series, and guide), and the **Artwork** cache.

| Section | Setting | Default | What it does |
|---|---|---|---|
| **Playlists** | One row per saved playlist | | How many items it has stored and their size, or **Not stored on this device**. Select it to clear what's stored. The active playlist downloads again right away, and any other the next time you switch to it. |
| | **Playlists kept on this device** | The 3 most recent | How many playlists keep their content stored, most recently used first: 1, 2, 3, or 5. A stored playlist opens at once when you [switch](#playlists) to it. The rest are cleared after you connect or switch. |
| **Guide** | **Guide data** | | The size of the active playlist's guide. Select it to download the guide again. The current guide stays visible while it reloads. |
| | **EPG refresh interval** | 1 hour | How often guide data is refreshed in the background: 30 minutes, 1 hour, or 6 hours. |
| **Artwork** | **Artwork cache** | | Posters and logos. Select it to clear them. They reload as you browse. |

**Clear everything**, at the bottom, removes your other playlists' stored content and all artwork, and downloads the active playlist's channels, movies, series, and guide again.

## Parental controls

*(v1.5.0+)* Hide categories behind a PIN, for example on a TV the kids use. Locked categories disappear everywhere in the app: Live TV, Movies, Series, search, the guide, favorites, Home, and Continue Watching.

| Setting | What it does |
|---|---|
| **Lock categories with a PIN** | Turns parental controls on. You choose a PIN of 4 to 8 digits. |
| **Change PIN** | Choose a new PIN. |
| **Lock adult categories automatically** | On by default. Locks categories with names like `18+`, `XXX`, or `Adults`, including ones your playlist adds later. |
| **Show locked content** | Shows the locked categories for now. They lock again when you leave the app, or after 30 minutes without use. |
| **Locked categories** | Choose which **Live TV**, **Movies**, and **Series** categories to lock. |

Once it's on, opening this page asks for the PIN. The PIN and your choices stay on this device, so set it up on each one, and each [playlist](#playlists) has its own locked categories. To limit what a login can reach on every device instead, give it a [playlist alias](../resources/playlist-alias.md) with only the groups it should see.

## Integrations

| Setting | Default | What it does |
|---|---|---|
| **Simkl** | Not connected | **Connect with Simkl** syncs your watch history with [Simkl](https://simkl.com). It signs in with a code or QR code, and a title counts as watched once you stop at 80% or later. *(v1.3.0+)* Once connected, the card shows the account's name. |
| **Trakt** | Not connected | **Connect with Trakt** syncs your watch history with [Trakt](https://trakt.tv). It signs in with a code, like [device pairing](device-pairing). *(v1.3.0+)* Once connected, the card shows the account's name. |
| **MDBList** | Not connected | *(v1.3.1+)* **Connect with MDBList** syncs your watch history with [MDBList](https://mdblist.com). It signs in with a code or QR code, and the card shows the account's name once connected. |
| **TheIntroDB** | On | Show **Skip Intro** and **Skip Credits** for movies and episodes, using community timestamps from [TheIntroDB](https://theintrodb.org). There's no account or key. Turn it off and the player never contacts TheIntroDB, and **Up next** appears at its usual time near the end instead of when the credits start. |
| **Online subtitles** | On | Adds **Search online** to the player's subtitle menu, for movies and episodes with an IMDb ID. It needs no account. **Subtitle source** can point to another Stremio subtitle add-on. |

*(v1.3.0+ with M3U Editor v0.14.2+)* If M3U Editor already sends this login's progress to [Simkl, Trakt, or *(v0.14.4+)* MDBList](../integrations/trakt_simkl_integration.md), the card says so and names the account. Connecting on the TV takes over for this device: its playback goes to the account connected on the TV, and M3U Editor skips that service for this device. Disconnect on the TV to use the server account again.

Leaving the page while a sign-in code is showing cancels that sign-in.

## What's New

The release notes for your version and every newer one. Left and Right change the version. M3U Editor has its own **What's New** too.

## Account

| Setting | What it does |
|---|---|
| **Playlists** | The playlists saved on this device. See [Playlists](#playlists). |
| **Active Viewer** | Switch between the viewers on this login, or add one with **Add New Viewer**. Each viewer has its own [Continue Watching](continue-watching) and favorites, like profiles on a streaming service. Shown when the login has viewers. |
| **Disconnect** | Sign out of the active playlist and remove it from this device. Any other saved playlists stay, listed under **Saved Playlists** when you sign in. If it was the only one, you'll need to [pair](device-pairing) or sign in again. |

### Playlists

*(v1.2.5+)* M3U TV can keep several playlists on one device and switch between them. Each one is a login: a playlist's [default login](../resources/playlist-auth.md#default-login), a [Playlist Auth](../resources/playlist-auth.md), or a [playlist alias](../resources/playlist-alias.md), on one server or several.

**Settings → Account → Playlists** lists them and marks the active one. Select a playlist to **Switch to Playlist**, **Rename Playlist**, or **Remove Playlist**. **Add Playlist** pairs or signs in to another one, and it becomes the active playlist.

- **Names:** a playlist is named after its login's username. When the same username is saved for two servers, the server is added, such as `admin@tv.example.com`. Your default login opens every playlist with the same username, so those are numbered. **Rename Playlist** gives one a clearer name.
- **Switching:** a playlist with its content stored on the device opens at once, then signs in and refreshes in the background. If it can't sign in, it stays on screen with the error at the top of Home. A playlist that isn't stored downloads first. How many are kept is set under [Storage](#storage).
- **What each playlist keeps:** its favorites, active viewer, proxy and transcoding choices, and guide. Your appearance and playback settings apply to every playlist.
- **Notifications** come from the active playlist only.

## Related

- [Guide and Playback](guide-and-playback) - using the guide, the player, and Multiview
- [M3U TV](overview) - getting the app and connecting it
