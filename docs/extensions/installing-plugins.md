---
sidebar_position: 2
description: How to install, trust, enable, and update plugins in M3U Editor.
tags:
  - Plugins
  - Installation
title: Installing Plugins
---

# Installing Plugins

A plugin runs only once an admin has trusted it, and only while its files are unchanged since. There are two ways to get one onto your install.

## Install an official plugin

1. Open **System → Plugins**.
2. Find the plugin in the list and click **Install**.

M3U Editor downloads the newest release from the plugin's GitHub repository that targets this version of the plugin API, checks it against its published checksum, and unpacks it into your plugins folder. Official plugins from the M3U Editor team are trusted as they install (set [`PLUGIN_AUTO_TRUST_OFFICIAL=false`](../advanced/environment-variables.md#other-features) to trust them yourself).

3. Open the plugin, fill in its settings, and click **Enable**.

## Install a plugin by hand

For a plugin of your own, or one shared outside the official list:

1. Copy the plugin's folder (the one holding its `plugin.json`) into `./data/plugins/` on the host, next to your compose file. Inside the container that's `/var/www/html/plugins`.
2. Open **System → Plugins** and click **Discover plugins**. The plugin appears, untrusted.
3. Open it and review what it asks for: its permissions, hooks, and schedules.
4. Click **Trust**. This records a fingerprint of its files.
5. Fill in its settings and click **Enable**.

A folder built for another plugin API (like a 0.x PHP plugin) isn't listed. Plugins have to be ported to JavaScript to run on 1.x. A plugin that needs a newer plugin API than your M3U Editor runs is listed, but can't be trusted until you update.

## Managing installed plugins

### Enable and disable

**Enable** and **Disable** on the plugin's page turn it on and off without changing its trust or settings.

### Check for file changes

**Check for File Changes** hashes the plugin's files and compares them with the fingerprint taken when it was trusted. If anything changed, the plugin stops until you review the change and trust it again. The same check runs before every run.

### Block

**Block** (under **Security** on the plugin's page) stops a plugin from running until you trust it again.

### Settings

Each plugin can have a settings form on its page. Settings take effect on its next run, and are kept when the plugin updates. See [Plugin Settings](./plugin-settings.md).

### Runs

Each action, hook, and schedule run is recorded on the plugin's page, with its log and result. Open a run to follow it live, or **Cancel** it. Runs older than [`PLUGIN_RUN_RETENTION_DAYS`](../advanced/environment-variables.md#other-features) (7 by default) are cleaned up.

## Updating

M3U Editor checks official plugins for new releases every few hours ([`PLUGIN_UPDATE_CHECK_FREQUENCY`](../advanced/environment-variables.md#other-features)), and **Check for updates** on a plugin's page checks it right away. When there's a newer release, the plugin's page offers **Update to** that version. Its settings are kept.

For a hand-placed plugin, replace its folder's files, then **Check for File Changes** and **Trust** it again.

## Docker and persistence

`/var/www/html/plugins` is linked to `./data/plugins`, in the config volume, so plugins survive image updates and container restarts. Their settings and run history are in the database. Their own files (`ctx.files`) are in the app's storage, under `plugin-data/<plugin-id>`.
