---
sidebar_position: 1
description: What plugins can do in M3U Editor, how installing and trusting them works, and where to find them.
tags:
  - Plugins
title: Plugin Overview
---

import LinkCards from '@site/src/components/LinkCards';

# Plugins

Plugins add your own automation to M3U Editor without changing the app itself. A plugin can react when a playlist or guide syncs, clean up channels or guide data, run on a schedule, or add actions you run by hand. Each plugin has its own settings, and keeps a history of its runs.

*(v1.0.0+)* Plugins are written in JavaScript and run inside M3U Editor in a sandbox. A plugin can only reach what its manifest asks for, through the `ctx` object M3U Editor hands it: no direct database access, no shell, and no files outside its own folder. Plugins written for 0.x (PHP, plugin API 1) don't run on 1.x and need porting. The official plugins already have been.

Plugins are optional. If you don't use them, [`PLUGINS_ENABLED=false`](../advanced/environment-variables.md#optional-features) hides them and stops their background worker to save memory.

## Where to find them

Plugins are under **System → Plugins** in the sidebar, for admins.

| Page | What it's for |
|---|---|
| **Plugins** | Every plugin M3U Editor knows about: the official ones you can install, and the ones on disk. **Discover plugins** rescans the plugin folders. |
| **Overview** | Installed plugins, available updates, recent runs, and anything needing attention, such as an install waiting for review or a plugin whose files changed. |
| **Installs** | Add a plugin from a zip or a GitHub repository, and review what it may do first. |
| **Create Plugin** | A wizard that makes the starter files for a plugin of your own. |
| A plugin's page | Its details, **Trust** and **Block**, **Check for File Changes**, **Check for updates**, **Uninstall**, its settings, its actions, and its run history. |
| A run's page | One run's log and result, with **Cancel** while it's running. |

## Official plugins

These are published by the M3U Editor team and install from the list with **Install**:

| Plugin | Does |
|---|---|
| **TV Logos** | Fills in channel logos from the open-source tv-logo/tv-logos and K-yzu/Logos repositories. |
| **Channels DVR** | Maps Gracenote station IDs from a local Channels DVR to your channels. |
| **YouTubearr** | Turns YouTube channels and playlists into live channels, with their own guide. |

## What a plugin can do

A plugin declares the kinds of work it does:

| Capability | Does |
|---|---|
| `channel_processor` | Changes or cleans up channels after a sync |
| `epg_processor` | Changes or enriches guide data |
| `epg_cache_enrichment` | Adds to guide data in the [EPG cache](../advanced/epg-optimization.md) |
| `stream_analysis` | Checks streams' health or quality |
| `scheduled` | Runs its actions on a schedule |

It can also run when something happens in M3U Editor:

| Hook | Runs |
|---|---|
| `playlist.synced` | After a playlist syncs |
| `epg.synced` | After a guide syncs |
| `epg.cache.generated` | After a guide's cache is rebuilt |
| `after.epg.map` | After an EPG map finishes |
| `channels.probed` | After a probe a plugin asked for ends |

`before.epg.map`, `before.epg.output.generate`, and `after.epg.output.generate` are also accepted in manifests, but reserved: M3U Editor doesn't run them yet.

## How plugins are kept safe

1. **Validation.** The manifest is checked before anything runs: its permissions, settings, actions, and schedules.
2. **Permissions.** Each thing a plugin can reach (reading or changing channels, calling the internet, writing its own files) is a permission it must declare, and the sandbox refuses anything it didn't.
3. **Trust.** An admin trusts the plugin, which records a fingerprint of its files. Approving an install trusts it. Official plugins installed from the M3U Editor team's GitHub releases are trusted for you.
4. **Integrity.** Before each run, the files are checked against that fingerprint. A changed file stops the plugin until it's trusted again.

A plugin only runs when it's enabled, valid, trusted, and unchanged.

<LinkCards
  items={[
    { to: '/docs/extensions/installing-plugins', icon: 'download', title: 'Install a plugin', text: 'Install, trust, and enable.' },
    { to: '/docs/extensions/plugin-settings', icon: 'tune', title: 'Plugin settings', text: 'How plugin settings and schedules work.' },
    { to: '/docs/extensions/developing-plugins', icon: 'code', title: 'Build a plugin', text: 'Write, test, and package your own.' },
    { to: '/docs/extensions/manifest-reference', icon: 'description', title: 'Manifest reference', text: 'Every field in plugin.json.' },
  ]}
/>
