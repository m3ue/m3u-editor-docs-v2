---
sidebar_position: 4
description: How a plugin's settings form, its values, and its schedules work.
tags:
  - Plugins
  - Configuration
title: Plugin Settings
---

# Plugin Settings

A plugin's `settings` in `plugin.json` become a form on its page under **System → Plugins**. Admins fill it in and save; the plugin reads the saved values on its next run.

## How settings reach the plugin

Every run, whether from a hook, a schedule, or an action, gets the saved settings as `ctx.settings`, keyed by each field's `id`:

```js
export function runAction(action, payload, ctx) {
  const host = ctx.settings.dvr_host ?? 'localhost';
  const port = Number(ctx.settings.dvr_port ?? 8089);
  // use host and port...
}
```

A setting that was never saved has its `default`, or isn't there at all, so give every read a fallback.

## Field types

| Type | Draws | Saved as |
|---|---|---|
| `text` | A one-line text box | A string |
| `textarea` | A multi-line text box | A string |
| `number` | A number, within `min` and `max` | A number |
| `boolean` | A switch | `true` or `false` |
| `select` | A drop-down of `options` | The picked value, or a list with `multiple` |
| `model_select` | A drop-down of the user's own playlists, EPGs, groups, and so on (see [Manifest Reference](./manifest-reference.md#field-types)) | The record's id, or a list with `multiple` |
| `tags` | A list of values typed in one at a time | A list of strings |
| `cron` | A cron expression, with a helper previewing its next runs | A string |
| `section` | A heading grouping the `fields` inside it | Nothing itself |

## Example

```json
"settings": [
  {
    "id": "dvr_host",
    "type": "text",
    "label": "DVR Host",
    "default": "localhost",
    "required": true,
    "helper_text": "Hostname or IP address of your DVR server."
  },
  {
    "id": "dvr_port",
    "type": "number",
    "label": "DVR Port",
    "default": 8089,
    "min": 1,
    "max": 65535
  },
  {
    "id": "ignored_tags",
    "type": "tags",
    "label": "Ignored Tags",
    "default": [],
    "helper_text": "Press Enter to add each tag."
  },
  {
    "id": "default_playlist_id",
    "type": "model_select",
    "label": "Default Playlist",
    "model": "App\\Models\\Playlist",
    "helper_text": "Playlist to sync stations into by default."
  },
  {
    "id": "log_level",
    "type": "select",
    "label": "Log Level",
    "default": "info",
    "options": { "info": "Info", "debug": "Debug", "warning": "Warning" }
  }
]
```

## Grouping settings into sections

A `section` puts a heading over related fields:

```json
"settings": [
  {
    "id": "connection",
    "type": "section",
    "label": "Connection",
    "description": "Where the DVR is.",
    "fields": [
      { "id": "dvr_host", "type": "text", "label": "DVR Host", "default": "localhost" },
      { "id": "dvr_port", "type": "number", "label": "DVR Port", "default": 8089 }
    ]
  }
]
```

Fields inside a section are still saved by their own `id`: `ctx.settings.dvr_host`, not `ctx.settings.connection.dvr_host`.

## Settings for a schedule

A `scheduled` plugin can let admins pick when it runs, with a `boolean` to switch the schedule on and a `cron` for when:

```json
"settings": [
  { "id": "nightly", "type": "boolean", "label": "Run every night", "default": false },
  { "id": "nightly_cron", "type": "cron", "label": "When", "default": "0 3 * * *" }
],
"schedules": [
  { "action": "tidy", "enabled_setting": "nightly", "cron_setting": "nightly_cron" }
]
```

M3U Editor checks the schedule every minute, in the app's timezone, and queues the action while the switch is on and the expression is due. See [Schedules](./manifest-reference.md#schedules).

## Where settings are stored

Settings are saved in the database with the plugin's record, and kept when the plugin updates.
