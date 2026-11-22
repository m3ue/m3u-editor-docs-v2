---
slug: m3u-tv-in-your-browser
title: "M3U TV, now in your browser"
description: M3U Editor 0.14.6 can install the full M3U TV app as a web app, built with WebAssembly. Live TV, movies, and series play in any modern browser, and MKV files play with full scrubbing, thanks to Mediabunny.
authors: [sparkison]
tags: [editor, tv]
image: /img/blog/m3u-tv-in-your-browser/featured.jpg
---

M3U TV has run on TVs, phones, tablets, and desktops. Starting with M3U Editor 0.14.6 it runs in a browser tab too. This isn't a cut-down web player. It's the same app, built from the same code, with the same Home screen, guide, Continue Watching, and detail pages you get on the couch.

![M3U TV running in a browser](/img/blog/m3u-tv-in-your-browser/home.webp)

<!-- truncate -->

## Install it from M3U Editor

Open **Settings → TV App** and find the new **Web App** section. Click **Install**, and M3U Editor downloads the latest web build from the M3U TV releases on GitHub, checks it against its published checksum, and serves it at `/m3u-tv/` on your server. Click **Open**, sign in the same way you would on a TV, and you're in.

![The Web App section in M3U Editor's TV App settings](/img/blog/m3u-tv-in-your-browser/web-app-settings.webp)

The web app updates separately from M3U Editor. When a new M3U TV release comes out, **Check for updates** finds it and **Update** installs it, with no need to wait for an editor release or pull a new image. If an update causes trouble, **Roll back** returns to the build you had before.

It works over plain `http://` too, so a server on your home network at `http://192.168.1.10` is fine. You don't need HTTPS or a certificate to use it.

## Built with WebAssembly

M3U TV is written in Flutter, and the web app is compiled to [WebAssembly](https://webassembly.org) rather than JavaScript. WebAssembly runs much closer to native speed, so scrolling the guide, moving between rows, and flipping through posters feel like the app, not like a web page imitating one.

Everything runs in your browser. Your server sends the same data it already sends to M3U TV on a TV, and your browser does the rest.

## How it plays

Browsers are pickier about video than a TV app is, so the web app chooses how to play each stream:

- **Live TV over HLS** plays with [hls.js](https://github.com/video-dev/hls.js), or with the browser's own HLS support where it has it, as in Safari.
- **Live MPEG-TS streams** play with [mpegts.js](https://github.com/xqq/mpegts.js).
- **MP4 and other formats the browser understands** play directly.
- **MKV** plays with Mediabunny, which is the interesting part.

If you ever need to know which one is in use, the player's diagnostics panel shows it next to **Backend**, for example `Mediabunny MKV: H.264, E-AC-3 to AAC`.

## MKV with full scrubbing, thanks to Mediabunny

<img src="/img/blog/m3u-tv-in-your-browser/mediabunny-logo.svg" alt="The Mediabunny logo" style={{width: 140, float: 'right', marginLeft: 24}} />

A lot of movies and series arrive as MKV files, and browsers don't play MKV. The usual fix is to transcode on the server, which costs CPU, takes a moment to start, and makes seeking awkward.

[Mediabunny](https://mediabunny.dev) is an open source library for reading and writing media files right in the browser. The web app uses it to open the MKV, pull the video out exactly as it is, and repackage it on the fly into a format the browser's player accepts. Nothing is re-encoded, so picture quality is untouched, and your server doesn't do any extra work.

Seeking works the way you'd expect. Drag the scrubber anywhere and Mediabunny jumps straight to the nearest keyframe, reading only the part of the file it needs. Jumps within what's already loaded are close to instant.

![An MKV movie's details in the M3U TV web app](/img/blog/m3u-tv-in-your-browser/movie-details.webp)

The audio was the hard part. Many MKVs carry Dolby Digital (AC-3), Dolby Digital Plus (E-AC-3), DTS, or Dolby TrueHD sound, and most browsers won't play any of them. Mediabunny's decoders for those formats and its AAC encoder, all built on FFmpeg and compiled to WebAssembly, convert that track to AAC as it plays, in 5.1 surround where the source has it. Each decoder only downloads the first time a file needs it. This also works over plain `http://`, where browsers otherwise turn off their built-in media encoders.

So that's a whole movie, played in a browser tab, straight from your provider or media server, with Dolby and DTS audio converted on the fly, and no transcoding on your server. Big thanks to [Vanilagy](https://github.com/Vanilagy) and everyone who works on Mediabunny for making it possible.

## Good to know

- **Use a modern browser.** Recent versions of Chrome, Edge, Firefox, and Safari support WebAssembly well enough to run the app.
- **MKV playback is only as fast as your source.** The browser reads the file as you watch, so a slow provider stalls here just as it would in any player. Files from your own Emby, Jellyfin, or Plex server on your network have plenty of headroom.
- **Atmos and DTS:X** play as regular surround. 7.1 tracks are mixed down to 5.1, and the height and object information isn't kept.
- **Posters from other sites** that don't allow browser requests load through M3U Editor's image proxy instead, so rows fill in normally.
- **Some extras stay on the TV apps for now**, such as multiview.

The web app needs M3U Editor 0.14.6 or later. Give it a try, and let us know how it plays for you on [GitHub](https://github.com/m3ue/m3u-tv/issues).
