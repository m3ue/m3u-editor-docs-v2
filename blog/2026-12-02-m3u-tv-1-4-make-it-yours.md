---
slug: m3u-tv-1-4-make-it-yours
title: "M3U TV 1.4: make it yours"
description: M3U TV 1.4 adds a floating player that keeps playing while you browse, six color themes, M3U TV rows on the Android TV home screen, DVR recordings you can watch while they record, and Linux packages with mpv built in.
authors: [sparkison]
tags: [release, tv]
image: /img/blog/m3u-tv-1-4-make-it-yours/featured.jpg
---

M3U TV 1.4 is about making the app fit the way you watch. Keep a show playing in the corner while you look for the next one, give the whole app a new look, and find your shows on the Android TV home screen without opening the app at all. Recordings can be watched while they're still recording, and Linux gets real packages.

![M3U TV's Home in the Cyberpunk color theme, with the floating player in the corner](/img/blog/m3u-tv-1-4-make-it-yours/home.webp)

<!-- truncate -->

## A floating player

Press **Minimize** in the player's controls and the video shrinks to a small window in the corner. It keeps playing while you browse the rest of the app: check the guide, look up a movie, or pick the next episode.

<video autoPlay loop muted playsInline poster="/img/blog/m3u-tv-1-4-make-it-yours/floating-player-poster.webp" aria-label="Playing a movie, minimizing it to the floating player, browsing Home and a movie page while it plays, then bringing it back full screen from Now Playing in the sidebar" style={{width: '100%', borderRadius: 8}}>
  <source src="/img/blog/m3u-tv-1-4-make-it-yours/floating-player.webm" type="video/webm" />
  <source src="/img/blog/m3u-tv-1-4-make-it-yours/floating-player.mp4" type="video/mp4" />
</video>

On a TV, **Now Playing** appears in the sidebar while the player floats. Select it to go back to full screen, or hold OK on it to close the player. With a mouse or touchscreen, click or tap the window for **Expand** and **Close**. Pick something else to play and the player comes back full screen with the new title.

If you'd rather Back did this than stop playback, turn on **Settings → Playback → Back minimizes the player**.

The floating player works on TVs, desktops, and the web app. On iPhone, iPad, and Android phones and tablets, the system's own picture-in-picture already does this job, so the app keeps using it there. See [Floating player](/docs/m3u-tv/guide-and-playback#floating-player).

## Six color themes

**Settings → Appearance → Color theme** opens a preview of the app next to six presets. Pick one and it applies right away, so you can try them all before you leave the page.

![The Color theme page, with a preview of the app beside the presets](/img/blog/m3u-tv-1-4-make-it-yours/color-themes.webp)

- **M3U TV**: the original indigo and rose.
- **M3U Editor** and **M3U Proxy**: match the app to the rest of your setup.
- **OLED Black**: a pure black background for OLED screens.
- **Dracula**: purple and pink, from the popular editor theme.
- **Cyberpunk**: neon yellow and turquoise over a glitchy haze.

A theme changes more than the colors. Each one comes with its own icon style, outlined, rounded, or sharp, so Cyberpunk feels different from OLED Black even before you look at the colors. See [Color theme](/docs/m3u-tv/settings#color-theme).

## On the Android TV home screen

On Android TV and Google TV, M3U TV now adds its own rows to the home screen:

- **Continue Watching**, with your Up Next episodes, in its own row and in the home screen's **Watch Next** row, with progress bars.
- **On Now**: your Live TV channels and what's airing on them, in your Live TV sort order.
- **Sports**: today's games that your channels carry, the same ones Home's Sports row shows.

The rows stay up to date while the app is closed, and picking a card goes straight into playback: a channel starts, and a movie or episode resumes where you left off.

Each row is on by default, under **Settings → Appearance → Android TV home screen**. Android TV only shows an app's first row automatically, so if one is missing, scroll to the bottom of the home screen, open **Customize channels**, and turn it on there. See [Android TV home screen](/docs/m3u-tv/settings#android-tv-home-screen).

## Watch recordings while they record

A [DVR](/docs/integrations/dvr_integration) recording no longer has to finish before you watch it. Open one that's still recording and M3U TV asks where to start: **Start from Beginning**, **Watch Live** at the newest part recorded, or **Resume** from where you left off. The scrub bar grows as the recording does.

When the recording ends, the player waits while M3U Editor finishes processing it, then carries on from the same spot in the finished file. You don't have to restart anything.

Every recording now remembers where you stopped, too, so you can come back to a long one later from the **Recordings** screen. This needs M3U Editor 0.14.7 or later. See [DVR recordings](/docs/m3u-tv/guide-and-playback#dvr-recordings).

## Linux packages

Linux now gets an **AppImage**, a **.deb**, and a **Flatpak**, next to the portable ZIP. Each one includes its own mpv, so there's nothing else to install and playback works the same on every distro.

- **AppImage**: make it executable and run it. Gear Lever and AppImageUpdate can keep it updated from GitHub.
- **.deb**: for Debian 13 and Ubuntu 24.04 or later.
- **Flatpak**: `flatpak install --user` the file, using the Freedesktop runtime from Flathub.

They need a 64-bit system with glibc 2.39 or newer. See [Linux](/docs/m3u-tv/overview#linux).

## Also in 1.4

- **A spotlight carousel on phones and tablets.** Turn on **Home spotlight** for a swipeable carousel at the top of Home, with your Continue Watching first and your newest movies and series after it.
- **Favorites from more places.** Movie and series pages have a **Favorite** button, and you can favorite channels, movies, and series straight from Search.
- **Multiview gets out of the way.** The title bar and channel names fade out after a few seconds, so the tiles fill the screen, and the screen stays awake while Multiview is open.
- **Updates for the sideloaded APK.** If you installed M3U TV on Android from GitHub or with the Downloader code, it can now download and install new versions itself. Installs from Google Play update through Play as usual.
- **Guide sync your way.** Choose how the app shows the guide loading in the background: a compact indicator, a full notification, or nothing at all.
- **An easier guide.** Channels with gaps in their guide data show **No EPG data** blocks, so the cursor can still move across the whole row. On desktop, a scrollbar lets you drag through the channels.
- **Fixes everywhere**, including a crash on some NVIDIA graphics cards in the Windows download from GitHub.

## Get it

M3U TV 1.4 is rolling out on the [App Store](https://apps.apple.com/us/app/m3u-tv/id6782398050), [Google Play](https://play.google.com/store/apps/details?id=dev.sparkison.tv), and the [Microsoft Store](https://apps.microsoft.com/detail/9P2PBHQ4XZ1L), and every download is on the [M3U TV page](/tv#download). If you use the web app, **Settings → TV App → Web App → Check for updates** in M3U Editor picks it up.

Let us know how it goes on [GitHub](https://github.com/m3ue/m3u-tv/issues).
