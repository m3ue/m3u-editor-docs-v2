---
sidebar_position: 5
description: Every field in a plugin's plugin.json, with the values M3U Editor accepts.
tags:
  - Plugins
  - Reference
title: Manifest Reference
---

# Manifest Reference

`plugin.json` describes a plugin: who it is, what it may do, and the settings, actions, hooks, and schedules it offers. M3U Editor checks it before the plugin can be trusted, and shows any problems on the plugin's page.

## Full example

```json
{
  "id": "channel-tidy",
  "name": "Channel Tidy",
  "version": "1.2.0",
  "api_version": "2.0.0",
  "description": "Turns off channels whose names match a pattern.",
  "author": "Your Name",
  "repository": "your-name/channel-tidy-plugin",
  "entrypoint": "plugin.js",
  "capabilities": ["channel_processor", "scheduled"],
  "hooks": ["playlist.synced"],
  "permissions": ["db_read", "db_write", "queue_jobs", "hook_subscriptions", "scheduled_runs"],
  "settings": [
    { "id": "pattern", "label": "Name pattern", "type": "text", "default": "^(XXX|ADULT)" },
    { "id": "nightly", "label": "Tidy every night", "type": "boolean", "default": false },
    { "id": "nightly_cron", "label": "When", "type": "cron", "default": "0 3 * * *" }
  ],
  "actions": [
    {
      "id": "tidy",
      "label": "Tidy a playlist",
      "dry_run": false,
      "requires_confirmation": true,
      "fields": [
        { "id": "playlist_id", "label": "Playlist", "type": "model_select", "model": "App\\Models\\Playlist", "required": true }
      ]
    }
  ],
  "schedules": [
    { "action": "tidy", "cron_setting": "nightly_cron", "enabled_setting": "nightly" }
  ]
}
```

## Top-level fields

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | string | Yes | 1 to 64 lowercase letters, digits, hyphens, or underscores, starting with a letter or digit. |
| `name` | string | Yes | The name shown in M3U Editor. |
| `version` | string | Yes | The plugin's own version. |
| `api_version` | string | Yes | The plugin API it's written for. `2.0.0` for M3U Editor 1.x; any `2.x` is accepted. |
| `entrypoint` | string | Yes | The `.js` (or `.mjs`) file to run, inside the plugin's folder. |
| `description` | string | No | One line about what it does. |
| `author` | string | No | Who wrote it. |
| `repository` | string | No | Its GitHub repository, as `owner/repo`, for updates. |
| `capabilities` | array | No | See [Capabilities](#capabilities). |
| `hooks` | array | No | See [Hooks](#hooks). |
| `permissions` | array | No | See [Permissions](#permissions). |
| `settings` | array | No | See [Settings fields](#settings-fields). |
| `actions` | array | No | See [Actions](#actions). |
| `schedules` | array | No | See [Schedules](#schedules). |

## Capabilities

| Capability | For a plugin that |
|---|---|
| `channel_processor` | Changes or cleans up channels |
| `epg_processor` | Changes or enriches guide data |
| `epg_cache_enrichment` | Adds to guide data in the EPG cache |
| `stream_analysis` | Checks streams' health or quality |
| `scheduled` | Runs actions on a schedule. Needs `schedules` and the `scheduled_runs` permission. |

## Hooks

| Hook | Fires |
|---|---|
| `playlist.synced` | After a playlist finishes syncing |
| `epg.synced` | After a guide finishes syncing |
| `epg.cache.generated` | After a guide's cache files are rebuilt |
| `before.epg.map`, `after.epg.map` | Reserved: accepted, not fired yet |
| `before.epg.output.generate`, `after.epg.output.generate` | Reserved: accepted, not fired yet |

Declaring hooks needs the `hook_subscriptions` and `queue_jobs` permissions. See [Hook payloads](./developing-plugins.md#hook-payloads).

## Permissions

| Permission | Lets the plugin |
|---|---|
| `db_read` | Read the user's playlists and channels (`ctx.playlists`, `ctx.channels.list`) |
| `db_write` | Change channels, and make its own channels and EPG |
| `filesystem_read` | Read its own files (`ctx.files.read`) |
| `filesystem_write` | Write its own files (`ctx.files.write`) |
| `network_egress` | Make HTTP requests (`ctx.http`) |
| `queue_jobs` | Run actions, hooks, or schedules. Needed by any plugin with actions or hooks. |
| `hook_subscriptions` | Receive hooks |
| `scheduled_runs` | Run actions on a schedule |
| `yt_dlp` | Look up YouTube videos and channels (`ctx.youtube`) |

`network_egress`, `filesystem_write`, and `db_write` are the ones to look at closely before trusting a plugin.

## Settings fields

Settings are a form on the plugin's page. Their saved values are `ctx.settings`, by `id`.

| Key | Type | Required | Description |
|---|---|---|---|
| `id` | string | Yes | The setting's key in `ctx.settings`. |
| `type` | string | Yes | One of the [field types](#field-types). |
| `label` | string | Yes | The field's label. |
| `helper_text` | string | No | Help shown under the field. |
| `default` | any | No | The value before it's saved. |
| `required` | boolean | No | Must be filled in. |
| `options` | object | For `select` | Values and their labels, as `{ "value": "Label" }`. |
| `multiple` | boolean | No | Pick several in a `select` or `model_select`. Saved as a list. |
| `min`, `max` | number | No | Limits for a `number`. |
| `model` | string | For `model_select` | What to pick from (below). |
| `label_attribute` | string | No | `name` (default) or `title`: the column `model_select` shows. |

### Field types

| Type | Draws |
|---|---|
| `text` | A one-line text box |
| `textarea` | A multi-line text box |
| `number` | A number |
| `boolean` | A switch |
| `select` | A drop-down of `options` |
| `model_select` | A drop-down of the user's own records of `model` |
| `tags` | A list of values typed in one by one |
| `cron` | A cron expression, with a helper that previews its next runs |
| `section` | A heading grouping the `fields` inside it |

`model_select` picks from `App\Models\Playlist`, `App\Models\CustomPlaylist`, `App\Models\MergedPlaylist`, `App\Models\Epg`, `App\Models\Group`, or `App\Models\StreamProfile`, always only the user's own.

A `section` takes a `label`, an optional `description`, and a non-empty `fields` list. Sections can nest.

## Actions

Actions are buttons on the plugin's page that open a form and run `runAction`.

| Key | Type | Required | Description |
|---|---|---|---|
| `id` | string | Yes | Passed to `runAction` as `action`. Unique in the plugin. |
| `label` | string | No | The button's label. |
| `dry_run` | boolean | No | Run with `ctx.dryRun` set. |
| `requires_confirmation` | boolean | No | Ask before running. |
| `fields` | array | No | The form, as [settings fields](#settings-fields). Its values are `runAction`'s `payload`. |

## Schedules

A `scheduled` plugin lists when to run its actions. Each is checked every minute.

| Key | Type | Required | Description |
|---|---|---|---|
| `action` | string | Yes | The `id` of one of its actions. |
| `cron` | string | One of these | A fixed cron expression, like `"0 3 * * *"`. |
| `cron_setting` | string | One of these | A setting holding the cron expression, so the user picks the time. Its value wins over `cron` when it's filled in. |
| `enabled_setting` | string | No | A `boolean` setting that turns the schedule on and off. |

A scheduled run isn't started while the same action is already queued or running. It runs with an empty `payload` (`{ "source": "schedule" }`) and `ctx.trigger` set to `schedule`, as the admin who trusted the plugin.

## Not supported in 1.x

These 0.x manifest features are refused by M3U Editor 1.x for now:

- `schema` (plugin-owned database tables, their UI tables, `table_select` fields, and run result tables)
- `api_endpoints` (the capability, and the endpoints it lists)
- `visible_when` and `visibility_provider` on fields (accepted, but every field is shown)
- A PHP `entrypoint` and `api_version` 1
