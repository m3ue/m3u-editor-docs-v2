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

:::tip Start with the wizard
**System → Plugins → Create Plugin** asks what your plugin does, then gives you a zip with a working `plugin.json` and `plugin.js`, a README, and, if you want them, a GitHub release workflow and an `AGENTS.md` with the plugin API's rules for AI coding tools.
:::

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
| `after.epg.map` | `{ map_id, epg_id, playlist_id, user_id, mapped, channel_count }`. Only when the map completes, not when it fails. |
| `channels.probed` | `{ playlist_id, user_id, probed_ids, failed_ids, error }`. `error` is `null` unless the probe itself couldn't run. |
| `epg.cache.generated` | `{ epg_id, playlist_ids, user_id }` |

A hook goes to every plugin that subscribes to it, so `channels.probed` can be about a probe another plugin asked for.

:::note
`epg.synced` and `epg.cache.generated` used to run as dry runs. From plugin API 2.1 they make real changes, as `playlist.synced` does.
:::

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
| `ctx.state.read()`, `.replace(revision, value)` | `plugin_state` | The plugin's saved data for this user (below) |
| `ctx.store.get(key)`, `.getMany(keys)`, `.set(key, value, options)`, `.setMany(entries, options)`, `.delete(keys)` | `plugin_state` | Entries the plugin keeps by key for this user (below) |
| `ctx.locks.acquire(name)`, `.release(name)` | | Keep two runs from doing the same work at once (below) |
| `ctx.playlists.list()`, `.get(id)` | `db_read` | The user's playlists, and one playlist's status (below) |
| `ctx.customPlaylists.list()`, `ctx.mergedPlaylists.list()` | `db_read` | The user's custom and merged playlists: `id`, `name`, and `uuid` |
| `ctx.groups.list(filter)` | `db_read` | A playlist's groups. Takes `playlist_id` (required), `is_vod`, `after_id`, and `limit`, up to 5,000. |
| `ctx.streamProfiles.list()` | `db_read` | The user's stream profiles: `id`, `name`, `description`, `format`, and `backend` |
| `ctx.channels.list(filter)`, `.get(id, { with })` | `db_read` | A page of a playlist's channels, or one channel or `null` (below) |
| `ctx.channels.update(id, fields)`, `.updateMany(rows)` | `db_write` | Change channels (below) |
| `ctx.channels.listOwned()`, `.create(fields)`, `.updateOwned(id, fields)`, `.deleteOwned(ids)` | `db_read`, `db_write` | Channels the plugin made itself |
| `ctx.epgs.list()`, `.channels(epgId, options)` | `db_read` | The user's guides and their channels, to read (below) |
| `ctx.epgs.programmes(epgId, options)` | `db_read` | A guide's programmes (below) |
| `ctx.epgs.updateProgrammes(epgId, changes)` | `db_write` | Change a guide's programmes (below) |
| `ctx.epg.ensure(name)`, `.upsertChannel(channel)`, `.deleteChannel(id)`, `.writeXmltv(xml, counts)`, `.delete()` | `db_write` | The plugin's own EPG (one per user), its channels, and its XMLTV file |
| `ctx.jobs.epgMaps(playlistId)`, `.scrubbers(playlistId)` | `db_read` | A playlist's saved EPG maps and channel scrubbers |
| `ctx.jobs.runEpgMap(mapId)`, `.runScrubber(scrubberId)`, `.probeLive(playlistId, ids)` | `playlist_jobs` and more | Have M3U Editor run one of its own jobs (below) |
| `ctx.tmdb.info()`, `.get(path, query)` | `tmdb` | Look up titles on TMDB (below) |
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

### Playlists

`ctx.playlists.get(id)` returns the playlist's `id`, `name`, `uuid`, `status`, and `synced` (when it last synced), with:

- **`syncing`** and **`scrubbing`**: whether a sync or a channel scrubber is working on it now.
- **`auto_merge`**: its merge settings, as `enabled`, `deactivate_failovers`, `prefer_catchup_as_primary`, and `check_resolution`.

It throws an error if the playlist isn't the user's.

### Channels

`ctx.channels.list(filter)` returns at most 5,000 channels, ordered by `id`. Page through bigger playlists with `after_id`, as in the example above. The filter takes:

| Key | Means |
|---|---|
| `playlist_id` | Required. One of the user's playlists. |
| `enabled`, `is_vod` | `true` or `false` |
| `group_id` | One group's channels |
| `missing` | Only channels with this column empty: `station_id`, `logo`, `tvg_shift`, `tmdb_id`, `imdb_id`, `title_custom`, `name_custom`, or `epg_channel_id` |
| `after_id` | Only channels after this `id` |
| `limit` | Up to 5,000, or 1,000 with `with` |
| `with` | More about each channel: `['health', 'failovers']`, or one of them |

Each channel has `id`, `playlist_id`, `group_id`, `group`, `group_internal`, `title`, `title_custom`, `name`, `name_custom`, `logo`, `logo_internal`, `logo_type`, `channel`, `sort`, `enabled`, `is_vod`, `can_merge`, `catchup`, `station_id`, `stream_id`, `stream_id_custom`, `tvg_shift`, `epg_channel_id`, `tmdb_id`, `imdb_id`, `year`, `lang`, `country`, and `fingerprint`, which changes when the provider puts a different stream behind the channel.

`with` adds what M3U Editor has already saved. It never opens a stream:

- **`health`**: `live` (the last scrubber result, or `null` if the channel was never scrubbed), `scrubbed_at`, `probe_enabled`, `probed_at`, and `video` (`width`, `height`, and `codec`, or `null`).
- **`failover_ids`** (from `failovers`): the IDs of its failover channels, in the order they're tried.

```js
const channels = ctx.channels.list({ playlist_id: playlistId, is_vod: false, with: ['health', 'failovers'] });
const dead = channels.filter((channel) => channel.health.live === false && channel.failover_ids.length === 0);
```

`ctx.channels.update(id, fields)` and `updateMany([{ id, ...fields }])` may change `title_custom`, `name_custom`, `logo`, `station_id`, `stream_id_custom`, `tvg_shift`, `tmdb_id`, `imdb_id`, `enabled`, `channel` (the number), and:

- **`sort`**: the sort order, a number.
- **`epg_channel_id`**: the guide match. The `id` of a channel in one of the user's guides, or `null` to clear it.
- **`group_id`**: the group to move the channel to. It has to be in the same playlist and of the same kind (live or VOD), and can't be a merged group.

`updateMany` saves every row or none: if one isn't valid, it throws an error and nothing changes. Only channels in the user's own playlists can be read or changed.

### Guides

`ctx.epgs` reads any of the user's guides. (`ctx.epg`, without the s, is the guide the plugin makes itself.)

`ctx.epgs.list()` returns each guide's `id`, `uuid`, `name`, `status`, `processing`, `synced`, `is_merged`, and `channel_count`. `ctx.epgs.channels(epgId, { after_id, limit })` returns the same for one guide, with:

- **`channels`**: a page of its channels, ordered by `id`: 1,000 unless you set `limit`, at most 5,000. Each has `id`, `channel_id`, `name`, `display_name`, `additional_display_names`, `lang`, and `icon`.
- **`xmltv_date`**: the date in the guide's own XMLTV file, or `null` if it has none or the guide is processing.

This matches a playlist's channels to a guide by name:

```js
function match(playlistId, epgId, ctx) {
  const byName = new Map();
  for (let afterId = 0; ; ) {
    const { channels } = ctx.epgs.channels(epgId, { after_id: afterId });
    if (channels.length === 0) break;
    afterId = channels[channels.length - 1].id;
    channels.forEach((channel) => byName.set((channel.display_name || channel.name || '').toLowerCase(), channel.id));
  }

  const unmatched = ctx.channels.list({ playlist_id: playlistId, is_vod: false, missing: 'epg_channel_id' });
  const changes = unmatched
    .map((channel) => ({ id: channel.id, epg_channel_id: byName.get((channel.title || '').toLowerCase()) }))
    .filter((change) => change.epg_channel_id);
  ctx.channels.updateMany(changes);
  return ctx.success(`Matched ${changes.length} of ${unmatched.length} channels.`);
}
```

### Programmes

`ctx.epgs.programmes(epgId, { after_id, limit, channel_ids })` reads a guide's programmes from its cache. It returns:

- **`status`**: `ok`, `busy` (the cache is in use, so try again), or `unavailable` (the guide has no finished cache, for example while it's syncing).
- **`programmes`**: up to 500, each as `{ id, hash, programme }`. `programme` has its `channel`, `start`, and `stop`, and the fields below.
- **`next`**: the `after_id` for the next page, or `null` on the last one.

`channel_ids` takes the guide's own channel IDs (each channel's `channel_id`), to read only those channels.

`ctx.epgs.updateProgrammes(epgId, [{ id, hash, changes }])` changes up to 500 programmes. Pass back the `hash` you read. `changes` may set:

| Field | Takes |
|---|---|
| `title`, `subtitle`, `desc`, `category`, `episode_num`, `rating` | Text |
| `icon` | An `http` or `https` URL, or empty text |
| `new`, `previously_shown`, `premiere` | `true` or `false` |
| `production_year` | A whole number, or `null` |
| `episode_nums` | A list of `{ system, value }` |
| `urls` | A list of `{ system, value }`, where `value` is an `http` or `https` URL |
| `images` | A list of `{ url, type, width, height, orient, size }` |

A list replaces the whole list. The call saves every change or none, and returns `{ status, updated, dry_run }`:

| `status` | Means |
|---|---|
| `applied` | The changes were saved. In a dry run they would have been, and `updated` is `0`. |
| `noop` | The programmes already had those values |
| `stale` | A programme changed since you read it. Nothing was saved, so read the page again. |
| `busy`, `unavailable` | As above. Nothing was saved. |

Each time M3U Editor rebuilds the guide's cache, these changes are lost. Make them from the `epg.cache.generated` hook, so they're made again after each rebuild:

```js
function addYears(epgId, ctx) {
  let changed = 0;
  let after = 0;
  while (after !== null) {
    const page = ctx.epgs.programmes(epgId, { after_id: after });
    if (page.status !== 'ok') return ctx.failure(`The guide is ${page.status}.`);

    const changes = page.programmes.flatMap(({ id, hash, programme }) => {
      const year = /\((\d{4})\)$/.exec(programme.title)?.[1];
      return year && !programme.production_year ? [{ id, hash, changes: { production_year: Number(year) } }] : [];
    });
    const result = ctx.epgs.updateProgrammes(epgId, changes);
    if (!['applied', 'noop'].includes(result.status)) return ctx.failure(`The guide is ${result.status}.`);

    changed += result.updated;
    after = page.next;
    ctx.heartbeat({ message: `${changed} programmes changed` });
  }
  return ctx.success(`Added the year to ${changed} programmes.`);
}
```

:::note
The changes show in the guides M3U Editor serves, not in the DVR. The DVR copies the guide's programmes before `epg.cache.generated` runs, so recording rules match the original titles and new flags.
:::

### TMDB

`ctx.tmdb` uses the TMDB API key and language saved in M3U Editor's settings. The plugin never sees the key, and its requests share M3U Editor's rate limit.

`info()` returns `{ configured, language }`. `get(path, query)` requests a path of TMDB's API v3 and returns `{ ok, status, data }`. It throws an error if no key is set up, so check `configured` first.

```js
if (ctx.tmdb.info().configured) {
  const { ok, data } = ctx.tmdb.get('/search/movie', { query: 'Metropolis', year: 1927 });
  const id = ok ? data.results[0]?.id : null;
}
```

### Saved state

`ctx.state` keeps one JSON value, up to 4 MB, for each user the plugin runs for. Unlike `ctx.files`, it notices when two runs save at the same time.

`read()` returns `{ revision, value }`: `0` and `null` before anything is saved. Pass that `revision` to `replace(revision, value)`. If another run saved in the meantime, it throws an error and saves nothing, so read again and redo your change.

```js
const { revision, value } = ctx.state.read();
ctx.state.replace(revision, { ...value, lastChannelId: 1234 });
```

### Stored entries

`ctx.store` keeps many small values by key, for each user the plugin runs for. Use it for caches and records, and `ctx.state` for one value that two runs may change at once.

```js
ctx.store.set('tmdb:metropolis', { id: 19 }, { ttl: 7 * 24 * 3600 });
const saved = ctx.store.get('tmdb:metropolis'); // null once it expires
```

- `ttl` is in seconds. Without one, an entry stays until it's deleted.
- `getMany(keys)` returns an object of the entries it found, by key. `setMany({ key: value }, { ttl })` saves every entry or none. `delete` takes a key or a list of keys.
- Keys are up to 255 characters, and values up to 256 KB. A call takes up to 500 entries, and a plugin keeps up to 100,000 for each user.

### Locks

`ctx.locks.acquire(name)` returns `true` when this run gets the lock, and `false` while another run of the plugin holds it. The lock is released when the run ends, however it ends, or earlier with `release(name)`.

```js
if (!ctx.locks.acquire(`guide-${epgId}`)) {
  return ctx.success('Another run is already working on this guide.');
}
```

### Jobs

`ctx.jobs` has M3U Editor run its own jobs. They need the `playlist_jobs`, `queue_jobs`, `db_read`, and `db_write` permissions.

| Call | Runs | Also needs |
|---|---|---|
| `runEpgMap(mapId)` | A saved EPG map | |
| `runScrubber(scrubberId)` | A saved channel scrubber, with its own settings, such as turning off dead channels | `network_egress` |
| `probeLive(playlistId, ids)` | A probe of 1 to 30 live channels that have probing on | `network_egress` |

Get the IDs from `ctx.jobs.epgMaps(playlistId)` and `ctx.jobs.scrubbers(playlistId)`.

Each call returns right away with `{ queued, busy, dry_run }`, and the job runs later:

- **`queued`** is `true` when the job will run.
- **`busy`** is `true` when it won't, because the playlist is syncing or scrubbing, or the same job is already waiting or running. Try again later, for example from a schedule.

A sync can still be finishing when `playlist.synced` fires, so a job asked for there may be `busy`.

To know when a job is done, subscribe to `after.epg.map` or `channels.probed`. A map can't be run again from its own `after.epg.map` hook. Take care with `probeLive` in `channels.probed`: probing the same channels each time never stops.

## Dry runs

An action with `"dry_run": true` in the manifest is run with `ctx.dryRun` set. Report what would change. Calls that change M3U Editor's records check their input and save nothing, and jobs aren't queued. `ctx.http` and `ctx.files` still work as usual, so skip those yourself where they'd change something.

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

Publish a GitHub release with the plugin zipped as `<id>-<tag>.zip` (for example `channel-tidy-v1.0.0.zip`), with `plugin.json` at the root of the zip or in its one top-level folder, and its checksum beside it as `<id>-<tag>.zip.sha256`. M3U Editor picks the newest release (pre-releases included) whose `plugin.json` targets its plugin API. Set `"repository": "owner/repo"` in the manifest so M3U Editor knows where updates come from. Anyone can then install it from **Installs** with that `owner/repo`, and gets your newer releases as updates. The release workflow from **Create Plugin** publishes these files each time you push a version tag.
