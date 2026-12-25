---
sidebar_position: 2
description: How to install, review, enable, update, and uninstall plugins in M3U Editor.
tags:
  - Plugins
  - Installation
title: Installing Plugins
---

# Installing Plugins

A plugin runs only once an admin has trusted it, and only while its files are unchanged since. Install an official one from the list, any other from GitHub or a zip, or copy its folder into place.

## Install an official plugin

1. Open **System → Plugins**.
2. Find the plugin in the list and click **Install**.

M3U Editor downloads the newest release from the plugin's GitHub repository that targets this version of the plugin API, checks it against its published checksum, and unpacks it into your plugins folder. Official plugins from the M3U Editor team are trusted as they install (set [`PLUGIN_AUTO_TRUST_OFFICIAL=false`](../advanced/environment-variables.md#other-features) to trust them yourself).

3. Open the plugin, fill in its settings, and click **Enable**.

## Install from GitHub or a zip

For a plugin outside the official list. Nothing it contains runs until you approve it.

1. Open **System → Plugins → Installs**.
2. Open the menu at the top right, and pick one:
   - **Install from GitHub**: enter the repository as `owner/repo`, or its GitHub URL. M3U Editor downloads its newest release for this version of the plugin API and checks it against its checksum.
   - **Upload Plugin**: pick the plugin's zip, up to 50 MB.
3. Review the plugin: its permissions, what it adds, and where it came from. If it can't be installed, the page says why.
4. Choose **Install** from the same menu. Turn on **Enable it now**, or leave it off to fill in the plugin's settings first.

**Discard** deletes the download and installs nothing. An install you haven't decided on stays under **Installs**, and shows on the **Overview**.

:::warning
Installing a plugin trusts it to run with the permissions on the review page. Only install plugins from people you trust.
:::

## Install a plugin by hand

To manage a plugin's files yourself:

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

### Uninstall

**Uninstall** (also under **Security**) deletes the plugin's files. Its settings, run history, and saved data are kept for a later install, unless you turn on **Delete its data too**. Channels and guides the plugin added always stay.

M3U Editor never deletes a folder you placed by hand. Delete that folder yourself first.

### Settings

Each plugin can have a settings form on its page. Settings take effect on its next run, and are kept when the plugin updates. See [Plugin Settings](./plugin-settings.md).

### Runs

Each action, hook, and schedule run is recorded on the plugin's page, with its log and result. Open a run to follow it live, or **Cancel** it. Runs older than [`PLUGIN_RUN_RETENTION_DAYS`](../advanced/environment-variables.md#other-features) (7 by default) are cleaned up.

## Updating

M3U Editor checks every plugin that has a GitHub repository for new releases every few hours ([`PLUGIN_UPDATE_CHECK_FREQUENCY`](../advanced/environment-variables.md#other-features)), and **Check for updates** on a plugin's page checks it right away. When there's a newer release, the plugin's page offers **Update to** that version, and the **Overview** lists it. Its settings are kept.

- An official plugin updates right away.
- Any other opens a review of the new version, which marks the permissions it adds. The version you have keeps running until you approve the new one.

To update a plugin you uploaded, you can also upload its newer zip.

For a hand-placed plugin, replace its folder's files, then **Check for File Changes** and **Trust** it again.

## Docker and persistence

`/var/www/html/plugins` is linked to `./data/plugins`, in the config volume, so plugins survive image updates and container restarts. Their settings and run history are in the database. Their own files (`ctx.files`) are in the app's storage, under `plugin-data/<plugin-id>`.
