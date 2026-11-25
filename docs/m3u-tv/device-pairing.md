---
sidebar_position: 3
title: Device Pairing
description: Sign M3U TV in on a TV with a short code entered from your phone or computer, instead of typing a password with the remote.
tags:
  - M3U TV
  - Security
  - Authentication
---

# Device Pairing

Typing a username and password with a TV remote is painful. With device pairing, the TV shows a short code, you enter it in M3U Editor on your phone or computer, and the TV signs itself in.

## Pair a TV

1. In M3U TV, choose **Pair with code**. The TV shows a code like `XKQP-9F3T`, and a QR code that opens the right page. *(v1.2.3+)* On a desktop or phone, **Copy code** copies it so you can paste it into M3U Editor.
2. In M3U Editor, go to **Administration → Devices → Device Pairing** (or scan the QR code), and enter the code. *(v0.14.7+)* If you're not an admin, it's under **Playlist → Device Pairing**. Earlier versions only let admins pair.
3. Under **Grant Access As**, choose which of your [Playlist Auths](/docs/resources/playlist-auth) the TV should use. If the list is empty, **Manage Auth** takes you to create one. A playlist's [default login](/docs/resources/playlist-auth#default-login) can't be paired; type it in on the TV instead.

The TV signs in within a few seconds. Pairing doesn't create a new login: the TV gets the one you chose, exactly as if you'd typed it in. To set the TV up as well, give that login a [Settings Profile](tv-profiles).

### Several playlists at once

*(M3U Editor v0.14.2+ with M3U TV v1.3.0+)* **Add credential** grants more than one login in a single pairing. Drag them into the order you want: the TV saves each one as a playlist in that order, named after the Playlist Auth, and signs in with the first. Switch between them later under [**Settings → Playlists**](settings#playlists) on the TV.

If the TV already has one of these playlists saved, it keeps its settings, and any name you gave it on the TV. Older versions of M3U TV sign in with the first login only.

## Why it's safe

Pairing follows the same design ([OAuth device authorization](https://datatracker.ietf.org/doc/html/rfc8628)) that streaming services use for their TV apps:

- **Codes only work for you.** A code can only be entered by someone signed in to M3U Editor, and the login you pick is checked against your account on the server.
- **Codes don't last.** Each expires after 10 minutes, and is deleted as soon as the TV collects its login, so it can't be reused.
- **Guessing doesn't work.** The TV polls with a long random code it never shows. Unknown and pending codes look the same from outside, requests are rate limited, and repeated wrong entries lock pairing for 10 minutes.

## Turn it off

Pairing is on by default. To turn it off, go to **Settings → TV App → Device Pairing** and turn off **Enable device pairing**. Pending pairing requests are rejected, and the **Device Pairing** page is hidden for everyone.

Pairing also needs **Enhanced output enabled** under **Settings → General**, like the rest of M3U TV.
