---
sidebar_position: 3
description: Write an M3U Editor plugin in JavaScript, with the ctx API it gets, and test it locally.
tags:
  - Plugins
  - Development
title: Developing Plugins
---

# Developing Plugins

*(v1.0.0+)* A plugin is a folder with two files:

- **`plugin.json`**: the manifest. Who the plugin is, what it asks permission for, its settings, actions, hooks, and schedules. See the [Manifest Reference](./manifest-reference.md).
- **`plugin.js`** (or whichever `.js` file the manifest's `entrypoint` names): an ES module that exports `runAction` and `runHook`.

Plugins run in a JavaScript sandbox inside M3U Editor. There's no Node.js, no `require` or `npm` packages, no filesystem, and no network except through `ctx`. Everything a plugin does to M3U Editor goes through the `ctx` object it's given, and each part of `ctx` needs a permission in the manifest.

:::info Porting a 0.x plugin
Plugins built for 0.x are PHP classes (plugin API 1) and don't run on 1.x. Port them by moving the logic into `plugin.js`, setting `"api_version": "2.0.0"` and `"entrypoint": "plugin.js"`, and replacing model and query calls with `ctx.playlists` and `ctx.channels`. The [TV Logos](https://github.com/m3ue/tv-logos-plugin) and [YouTubearr](https://github.com/m3ue/youtubearr-plugin) plugins are ported examples.
:::

## A minimal plugin

`plugin.json`:

```json
{
  "id": "channel-tidy",
  "name": "Channel Tidy",
  "version": "1.0.0",
  "api_version": "2.0.0",
  "description": "Turns off channels whose names match a pattern.",
  "entrypoint": "plugin.js",
  "capabilities": ["channel_processor"],
  "hooks": ["playlist.synced"],
  "permissions": ["db_read", "db_write", "queue_jobs", "hook_subscriptions"],
  "settings": [
    { "id": "pattern", "label": "Name pattern", "type": "text", "default": "^(XXX|ADULT)" }
  ],
  "actions": [
    {
      "id": "tidy",
      "label": "Tidy a playlist",
      "fields": [
        { "id": "playlist_id", "label": "Playlist", "type": "model_select", "model": "App\\Models\\Playlist", "required": true }
      ]
    }
  ]
}
```

`plugin.js`:

```js
export function runAction(action, payload, ctx) {
  if (action === 'tidy') {
    return tidy(Number(payload.playlist_id), ctx);
  }
  return ctx.failure(`Unknown action [${action}].`);
}

export function runHook(hook, payload, ctx) {
  if (hook === 'playlist.synced') {
    return tidy(payload.playlist_id, ctx);
  }
  return ctx.success(`Hook [${hook}] isn't handled.`);
}

function tidy(playlistId, ctx) {
  const pattern = new RegExp(ctx.settings.pattern ?? '^$', 'i');
  let afterId = 0;
  let turnedOff = 0;

  for (;;) {
    const channels = ctx.channels.list({ playlist_id: playlistId, enabled: true, after_id: afterId, limit: 1000 });
    if (channels.length === 0) break;
    afterId = channels[channels.length - 1].id;

    const matches = channels.filter((channel) => pattern.test(channel.title_custom || channel.title || ''));
    if (!ctx.dryRun && matches.length > 0) {
      ctx.channels.updateMany(matches.map((channel) => ({ id: channel.id, enabled: false })));
    }
    turnedOff += matches.length;
    ctx.heartbeat({ message: `${turnedOff} channels matched so far` });
  }

  return ctx.success(`${ctx.dryRun ? 'Would turn off' : 'Turned off'} ${turnedOff} channels.`, { turnedOff });
}
```

## The entrypoint

`plugin.js` exports two functions. Both may be `async`.

| Function | Called for | Arguments |
|---|---|---|
| `runAction(action, payload, ctx)` | An action run from the plugin's page, or by a schedule | The action's `id`, and the values its form was filled with |
| `runHook(hook, payload, ctx)` | A hook the plugin subscribes to | The hook's name, and what it passes (below) |

Return `ctx.success(summary, data)` or `ctx.failure(summary, data)`. A plain string counts as a success with that summary, and returning nothing counts as a success with "Done.". A thrown error fails the run with its message.

Don't do work at the top level of the module: it's loaded for every run.

### Hook payloads

| Hook | `payload` |
|---|---|
| `playlist.synced` | `{ playlist_id, user_id }` |
| `epg.synced` | `{ epg_id, user_id }` |
| `epg.cache.generated` | `{ epg_id, playlist_ids, user_id }`. Runs as a dry run. |

## The `ctx` object

| Member | Permission | What it is |
|---|---|---|
| `ctx.plugin` | | The plugin's `id`, `name`, and `version` |
| `ctx.settings` | | The saved settings, by field `id` |
| `ctx.dryRun` | | `true` when the run must not change anything |
| `ctx.trigger`, `ctx.hook` | | What started the run, and the hook's name for a hook run |
| `ctx.user` | | The user the run is for: `{ id, name }`, or `null` |
| `ctx.log(message, context)`, `.info`, `.warning`, `.error`, `.debug` | | Write to the run's log. `console.log` and friends write there too. |
| `ctx.heartbeat(progress, message)` | | Report progress (0 to 100) and a message. Also stops the run here if it was cancelled. Call it regularly in long loops. |
| `ctx.isCancelled()` | | Whether the run was cancelled |
| `ctx.success(summary, data)`, `ctx.failure(summary, data)` | | The run's result |
| `ctx.http.get(url, options)`, `.post(url, body, options)`, `.put`, `.patch`, `.delete`, `.request(options)` | `network_egress` | HTTP requests (below) |
| `ctx.files.read(name)`, `.readJson(name)` | `filesystem_read` | Read one of the plugin's own files, or `null` |
| `ctx.files.write(name, contents)`, `.delete(name)` | `filesystem_write` | Write or delete one of the plugin's own files, up to 20 MB each |
| `ctx.playlists.list()` | `db_read` | The user's playlists |
| `ctx.channels.list(filter)` | `db_read` | A page of a playlist's channels (below) |
| `ctx.channels.update(id, fields)`, `.updateMany(rows)` | `db_write` | Change channels (below) |
| `ctx.channels.listOwned()`, `.create(fields)`, `.updateOwned(id, fields)`, `.deleteOwned(ids)` | `db_read`, `db_write` | Channels the plugin made itself |
| `ctx.epg.ensure(name)`, `.upsertChannel(channel)`, `.deleteChannel(id)`, `.writeXmltv(xml, counts)`, `.delete()` | `db_write` | The plugin's own EPG (one per user), its channels, and its XMLTV file |
| `ctx.youtube.metadata(url, options)` | `yt_dlp` | yt-dlp's details for a YouTube URL, or `null` |

Everything is synchronous from the plugin's point of view: `ctx.http.get` returns the response, not a promise.

### HTTP

```js
const response = ctx.http.get('https://example.com/api/stations', {
  headers: { Accept: 'application/json' },
  timeout: 30,
});
if (!response.ok) {
  return ctx.failure(`The API answered ${response.status}.`);
}
const stations = response.json();
```

A response has `status`, `ok`, `headers`, `body` (text), and `json()`. `post`, `put`, and `patch` send an object as JSON, or a string as it is. `timeout` is in seconds, 30 by default, at most 120.

### Channels

`ctx.channels.list(filter)` returns at most 5,000 channels, ordered by `id`. Page through bigger playlists with `after_id`, as in the example above. The filter takes:

| Key | Means |
|---|---|
| `playlist_id` | Required. One of the user's playlists. |
| `enabled`, `is_vod` | `true` or `false` |
| `group_id` | One group's channels |
| `missing` | Only channels with this column empty: `station_id`, `logo`, `tvg_shift`, `tmdb_id`, `imdb_id`, `title_custom`, `name_custom`, or `epg_channel_id` |
| `after_id` | Only channels after this `id` |
| `limit` | Up to 5,000 |

Each channel has `id`, `playlist_id`, `group_id`, `group`, `title`, `title_custom`, `name`, `name_custom`, `logo`, `logo_internal`, `channel`, `sort`, `enabled`, `is_vod`, `station_id`, `stream_id`, `stream_id_custom`, `tvg_shift`, `epg_channel_id`, `tmdb_id`, `imdb_id`, `year`, `lang`, and `country`.

`ctx.channels.update(id, fields)` and `updateMany([{ id, ...fields }])` may change `title_custom`, `name_custom`, `logo`, `station_id`, `stream_id_custom`, `tvg_shift`, `tmdb_id`, `imdb_id`, `enabled`, and `channel` (the number). Only channels in the user's own playlists can be read or changed.

## Dry runs

An action with `"dry_run": true` in the manifest is run with `ctx.dryRun` set. So is `epg.cache.generated`. Report what would change, and change nothing.

## Testing locally

Point M3U Editor at the folder you're working in:

```yaml
environment:
  - PLUGIN_INSTALL_MODE=dev
  - PLUGIN_DEV_DIRECTORIES=/plugins-dev
volumes:
  - ./my-plugins:/plugins-dev
```

Then **Discover plugins** on **System → Plugins**. Errors in the manifest show on the plugin's page. Each time you change a file, **Check for File Changes** and **Trust** it again, then run an action and read its log.

## Publishing

Publish a GitHub release with the plugin zipped as `<id>-<tag>.zip` (for example `channel-tidy-v1.0.0.zip`), with `plugin.json` at the root of the zip, and its checksum beside it as `<id>-<tag>.zip.sha256`. M3U Editor picks the newest release (pre-releases included) whose `plugin.json` targets its plugin API. Set `"repository": "owner/repo"` in the manifest so M3U Editor knows where updates come from. Plugins in the official list install and update from these releases.
