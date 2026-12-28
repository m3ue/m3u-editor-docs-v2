---
sidebar_position: 2
description: Every environment variable M3U Editor reads, grouped by what it controls, with defaults.
tags:
  - Advanced
  - Configuration
  - Environment
title: Environment Variables
---

# Environment Variables

Environment variables configure what M3U Editor needs before it starts. Set them in the `m3u-editor` service's `environment:` section, or in the `.env` file next to your compose file, then run `docker compose up -d` to apply them.

Most people only need the few covered in [Editor Configuration](../configuration.md). Everything else has a sensible default. Settings you can change in the app are in the [Settings Reference](settings-reference); when a variable below also exists as a setting, the variable wins and the setting is locked.

M3U Proxy has its own variables, in the [proxy's Configuration Reference](../proxy/configuration.md).

## Application

| Variable | Default | What it does |
|---|---|---|
| `APP_URL` | `http://localhost` | The address players use to reach the editor, without the port. Used in every link it builds. |
| `APP_PORT` | `36400` | The port the editor listens on. Added to `http://` links. |
| `TZ` | `UTC` | The timezone. **Application Timezone** in **Settings → General** overrides it. |
| `XTREAM_ONLY_ENABLED`, `XTREAM_PORT` | `false`, `36401` | Also serve only the Xtream API on a second port. |
| `APP_KEY` | Generated | The encryption key. Set it yourself only when moving an install. |
| `LOG_DIR` | `/var/www/config/logs` | Where log files are written. |

## Database

| Variable | Default | What it does |
|---|---|---|
| `DB_CONNECTION` | None | Must be `pgsql`: 1.x runs on PostgreSQL only, and won't start without it. The shipped compose files set it. |
| `ENABLE_POSTGRES` | `false` | Run PostgreSQL inside the editor container. |
| `PG_DATABASE`, `PG_USER`, `PG_PASSWORD`, `PG_PORT` | `m3ue`, `m3ue`, none, `5432` | The embedded PostgreSQL's database and login. |
| `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | `127.0.0.1`, `5432`, `m3ue` | Where the app connects. For embedded PostgreSQL, match the `PG_*` values. |
| `SQLITE_MIGRATE` | `false` | Move an existing 0.x SQLite database into PostgreSQL on the next start. See [SQLite to PostgreSQL](./sqlite-to-postgres.md). |
| `TRGM_THRESHOLD` | `0.35` | Similarity threshold for [wider EPG matching](../resources/epg-setup.md#improve-the-matches) on PostgreSQL. |
| `POSTGRES_VERSION` | `17` | Which embedded PostgreSQL major to run. Set to `18` and restart to upgrade an existing install in place. See [Upgrading embedded PostgreSQL](postgres-upgrade). |
| `POSTGRES_ROLLBACK` | `false` | Required alongside a lowered `POSTGRES_VERSION` to actually roll back after an upgrade. See [Upgrading embedded PostgreSQL](postgres-upgrade). |
| `PG_CLIENT_VERSION` | Matches the embedded version | Which PostgreSQL client tools (`pg_dump`/`psql`) backup/restore uses. Only needs setting by hand for an *external* PostgreSQL server on a different major. |

See [Editor Configuration](../configuration.md#database) for each setup, [SQLite to PostgreSQL](sqlite-to-postgres) to move an existing install, and [Upgrading embedded PostgreSQL](postgres-upgrade) to move from 17 to 18.

## Redis

| Variable | Default | What it does |
|---|---|---|
| `REDIS_ENABLED` | `true` | Run Redis inside the editor container. Set `false` to use a separate Redis. |
| `REDIS_HOST` | `localhost` | The Redis server. |
| `REDIS_SERVER_PORT` | `36790` | The Redis port. The separate Redis container in the compose files uses `6379`. |
| `REDIS_PASSWORD` | `M3U_PROXY_TOKEN`, or generated | The Redis password. |

## M3U Proxy

| Variable | Default | What it does |
|---|---|---|
| `M3U_PROXY_ENABLED` | `true` | `true` runs the proxy inside the editor container. `false` uses a separate proxy container. |
| `M3U_PROXY_HOST`, `M3U_PROXY_PORT` | `127.0.0.1`, `8085` | Where the separate proxy is, like `m3u-proxy` and `38085`. |
| `M3U_PROXY_TOKEN` | Generated for the embedded proxy | The shared token. Must match `API_TOKEN` on a separate proxy. |
| `M3U_PROXY_PUBLIC_URL` | None | The proxy's public address, when players reach it somewhere other than through the editor. |
| `M3U_PROXY_INTEGRATION_ENABLED` | `true` | Set `false` to hide every proxy feature, for installs that don't use it. |
| `M3U_PROXY_FAILOVER_RESOLVER_URL` | None | The **Resolver URL** for [smart failover](../proxy/failover.md#smart-failover). Locks the setting. |
| `M3U_PROXY_LOG_LEVEL` | `ERROR` | Log level for the embedded proxy. |
| `M3U_PROXY_ALLOW_UNAUTHENTICATED_CALLBACKS` | `false` | Accept calls from the proxy with no token. Only for a trusted local setup with no token set. |
| `M3U_PROXY_ISOLATED_CALLBACK_RATE_LIMITS` | `false` | *(v0.13.7+)* Give each kind of proxy callback its own rate limit. Without it, they share one limit of 120 a minute, so a burst of webhooks can hold up failover lookups. |
| `M3U_PROXY_CALLBACK_RESOLVER_PER_MINUTE`, `M3U_PROXY_CALLBACK_WEBHOOK_PER_MINUTE`, `M3U_PROXY_CALLBACK_BROADCAST_PER_MINUTE`, `M3U_PROXY_CALLBACK_DVR_PER_MINUTE` | `120` each | *(v0.13.7+)* The per-minute limits for failover lookups, webhooks, broadcasts, and DVR callbacks, used when the variable above is `true`. From `1` to `60000`; anything else uses `120`. |
| `M3U_PROXY_NORMALIZE_LIVE_OUTPUT` | `false` | *(v0.13.7+)* The default for [live normalization](../proxy/failover.md#when-the-player-freezes-after-a-failover) until the setting is saved in **Settings → Proxy**. |
| `PROXY_URL_OVERRIDE`, `PROXY_URL_OVERRIDE_INCLUDE_LOGOS` | None | The proxy's **Override URL**, and whether logos use it. Lock the settings. |
| `MEDIA_SERVER_PROXY_URL_VERSION` | `1` | Raise it to make every media server stream link generated before stop working. |
| `ALLOW_PRIVATE_WEBHOOK_URLS` | `false` | Let post-process webhooks call private addresses, like a media server on your LAN. |
| `ALLOW_PRIVATE_STREAM_CHECKS` | `false` | Let every user's stream checks (availability, probes, and scrubbers) and AIOStreams playback reach private addresses. Admins' always can. **Allow private servers and channels for all users** in **Settings → General** allows this too. |
| `ALLOW_PRIVATE_SOURCE_URLS` | None | Let every user's playlists, EPGs, and Xtream accounts use private addresses, like Threadfin or a tuner on your LAN. Admins' always can. Overrides **Allow private playlist and EPG sources for all users** in **Settings → General** and locks it, whether it's `true` or `false`. With both off, other users' sources on private addresses don't sync. |
| `SESSION_SECURE_COOKIE` | Per visitor | Whether login cookies only work over HTTPS. By default that follows how each visitor connects, so you can sign in over both `http://` and `https://`. `true` or `false` decides it for everyone. |

The embedded proxy also reads these, which a separate proxy container sets for itself:

| Variable | Default | What it does |
|---|---|---|
| `HLS_TEMP_DIR` | `/var/www/html/storage/app/hls-segments` | Where transcoded HLS output is written. Mount `/dev/shm` or a `tmpfs` here to keep it in memory. |
| `HLS_BROADCAST_DIR` | Same as `HLS_TEMP_DIR` | Where [Network](../integrations/media_networks_integration.md) broadcasts are written. |
| `HLS_GC_ENABLED`, `HLS_GC_INTERVAL`, `HLS_GC_AGE_THRESHOLD` | `true`, `600`, `7200` | Cleanup of leftover HLS files: how often, in seconds, and at what age. |
| `BROADCAST_GC_ENABLED` | `true` | Clean up leftover broadcast folders. |

## Storage

| Variable | Default | What it does |
|---|---|---|
| `DVR_STORAGE_PATH` | Inside the container | Where [DVR](../integrations/dvr_integration.md) recordings are saved. Mount a volume here. |
| `CACHE_STORAGE_PATH` | Inside the container | Where [cached downloads](cached-content) are saved. Mount a volume here. |

## Playlists and syncs

| Variable | Default | What it does |
|---|---|---|
| `INVALIDATE_IMPORT` | None | Turn [sync invalidation](../resources/playlists.md#protect-against-bad-syncs) on or off. Locks the setting. |
| `INVALIDATE_IMPORT_THRESHOLD`, `INVALIDATE_IMPORT_SERIES_THRESHOLD`, `INVALIDATE_IMPORT_GROUP_THRESHOLD` | None | The invalidation thresholds. Lock the settings. |
| `FAILED_RETRY_COOLDOWN_MINUTES` | None (setting default 15) | Minutes before a failed playlist or EPG sync is retried. Locks the setting. |
| `AUTO_RETRY_503_ENABLED` | `true` | Retry a sync that failed because the provider's server returned an error (500, 502, 503, or 504). |
| `AUTO_RETRY_503_MAX`, `AUTO_RETRY_503_COOLDOWN_MINUTES` | `3`, `10` | How many times, and the cooldown before the count resets. |
| `AUTO_RETRY_503_DELAY_MIN_SECONDS`, `AUTO_RETRY_503_DELAY_MAX_SECONDS` | `300`, `900` | The wait before each retry is picked between these. |
| `PLAYLIST_DOWNLOAD_TIMEOUT`, `EPG_DOWNLOAD_TIMEOUT` | `900` | Seconds allowed to download a playlist or guide. Raise for very large files on slow connections. |
| `MEDIA_SERVER_SYNC_TIMEOUT` | `7200` | Seconds a media server sync can run before it is stopped. The most allowed is `7500`. |
| `MEDIA_SERVER_REQUEST_TIMEOUT` | `30` | Seconds each request to a media server can take during a sync. Raise for slow or remote servers. |
| `MAX_CHANNELS` | `50000` | The most channels a playlist can import. |
| `DISABLE_SYNC_LOGS` | `false` | Turn off sync logs everywhere, for speed. |
| `DISABLE_M3U_XTREAM_FORMAT` | `false` | Put provider URLs directly in M3U output for every playlist. Locks the playlist setting. |
| `DEFAULT_EPG_DAYS` | `7` | Days of guide data to output. |
| `DEFAULT_EPG_CATCHUP_DAYS` | `7` | Catch-up days reported when a channel has catch-up but no duration. `0` reports none. |
| `STUCK_PROCESSING_MINUTES` | `240` | After this long, a playlist or EPG stuck in "processing" is reset so it can sync again. |
| `SYNC_RUN_STALE_MINUTES` | `20` | After this long without progress, a sync run is marked as failed. |
| `ALLOWED_PLAYLIST_DOMAINS` | None | Only allow playlist URLs from these domains, comma-separated, with wildcards. Also applies to connection tests and the API. Locks the setting. |
| `TVGID_REGEX` | `/[^a-zA-Z0-9_\-\.]/` | Characters removed from generated `tvg-id` values. |

## Images

| Variable | Default | What it does |
|---|---|---|
| `LOGO_CACHE_EXPIRY_DAYS` | `30` | How long cached logos are kept. |
| `PROXY_IMAGE_RESIZE_ENABLED` | None (setting default on) | Turn **Optimize cached artwork** on or off. Locks the setting. |
| `PROXY_IMAGE_RESIZE_POSTER_WIDTH`, `_BACKDROP_WIDTH`, `_TITLE_LOGO_WIDTH`, `_PHOTO_WIDTH` | None (600, 1280, 800, 300) | Maximum widths for each kind of image. Lock the settings. |
| `PROXY_IMAGE_RESIZE_QUALITY` | None (70) | Compression quality, 1 to 100. Locks the setting. |
| `PROXY_IMAGE_RESIZE_MAX` | `1920` | The largest width any image can be set to. |

## Sign-in

| Variable | Default | What it does |
|---|---|---|
| `LOGIN_PATH` | `login` | The path of the sign-in page. |
| `REDIRECT_GUEST_TO_LOGIN` | `true` | Send signed-out visitors to the sign-in page. |
| `AUTO_LOGIN`, `AUTO_LOGIN_EMAIL` | `false`, `admin@test.com` | Sign in automatically as this user, with no password. Only for a private, single-user setup. |
| `OIDC_*` | | Single sign-on. See [Single Sign-On](sso-oidc). |

## Optional features

*(v0.14.0+)* Switch off features you don't use to save memory. Set to `false`, each one is hidden in the app, its syncs, schedules, and hooks stop, and its [background worker](#background-workers) isn't started, which saves the memory it would use. Nothing is deleted: turn it back on and it carries on where it left off.

| Variable | Default | Turns off |
|---|---|---|
| `PLUGINS_ENABLED` | `true` | [Plugins](../extensions/overview.md): their pages, hooks, and scheduled runs. |
| `SCHEDULES_DIRECT_ENABLED` | `true` | [Schedules Direct](../resources/epg-setup.md#add-guide-data) guides: adding them, and syncing the ones you have. Guide data they already imported is still served. |
| `AIOSTREAMS_ENABLED` | `true` | [AIOStreams](../integrations/aiostreams_integration.md): its integrations, catalogs, and stream finding. Titles already in your library keep the streams found for them. |
| `CACHED_CONTENT_ENABLED` | `true` | [Cached downloads](cached-content), whatever **Enable cache** is set to. Titles play from the provider instead. |

Only the value `false` turns these off. A blank or any other value leaves them on, so an empty line in a templated `.env` can't switch a feature off by accident. `DVR_ENABLED` (below) turns the DVR off in the same way.

## Other features

| Variable | Default | What it does |
|---|---|---|
| `DVR_ENABLED` | `true` | Turn the [DVR](../integrations/dvr_integration.md) off everywhere with `false`. |
| `DVR_INITIAL_LOOKAHEAD_DAYS` | `14` | Days of guide data recording rules are matched against. |
| `DVR_COMSKIP_PATH`, `DVR_COMSKIP_INI` | Built in | The Comskip program and its settings file. |
| `DVR_FFMPEG_PATH` | `/usr/bin/ffmpeg` | The ffmpeg that joins a recording's segments into one file. |
| `DVR_STREAM_BASE_URL` | `APP_URL` | The base of the DVR library's stream links, for a proxy in another container that reaches the editor by its Docker hostname. |
| `DVR_TMDB_API_KEY` | None | A TMDB key for recording artwork and details, used when neither the DVR's settings nor **Settings → Integrations** have one. |
| `DVR_COMSKIP_TIMEOUT_SECONDS` | `0` | Longest Comskip may run. `0` means no limit. |
| `DVR_MAX_ATTEMPTS_PER_AIRING` | `3` | Attempts to record one airing. |
| `PLAYLIST_TMDB_DYNAMIC_GROUPS` | `true` | Turn off TMDB [Dynamic Groups](../integrations/tmdb_integration.md#dynamic-groups) and genre sorting. |
| `NETWORK_BROADCAST_ENABLED` | `false` | Show broadcast status on Network playlists. Broadcasting itself is turned on per [Network](../integrations/media_networks_integration.md). |
| `PUSH_RELAY_URL` | The shared relay | Your own [push relay](../m3u-tv/push-notifications.md). |
| `PUSH_RELAY_STALE_DAYS` | `60` | Days before a phone that stopped checking in is removed. |
| `SHOW_WAN_DETAILS` | None | Show or hide the WAN address in the menu. Locks the setting. |
| `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, and other provider keys | | Keys for the [AI Copilot](../ai-copilot/configuration.md#provider-and-model)'s provider. The provider and model are picked in **Settings → AI Copilot**. |
| `BACKUP_ARCHIVE_PASSWORD` | None | Encrypt backup files with this password. |
| `UPLOAD_MAX_MB` | `1024` | The largest playlist, EPG or backup file you can upload, in megabytes. A [reverse proxy](../deployment/caddy-vs-nginx.md) in front of M3U Editor may have a lower limit of its own. |
| `PLUGIN_INSTALL_MODE`, `PLUGIN_DEV_DIRECTORIES` | `normal`, none | `dev` also reads plugins from the comma-separated folders in `PLUGIN_DEV_DIRECTORIES`, for [writing your own](../extensions/developing-plugins.md#testing-locally). |
| `PLUGIN_AUTO_TRUST_OFFICIAL` | `true` | Trust official plugins as they install from the M3U Editor team's GitHub releases. |
| `PLUGIN_UPDATE_CHECK_ENABLED`, `PLUGIN_UPDATE_CHECK_FREQUENCY` | `true`, `4` | Check plugins that have a GitHub repository for new releases, every this many hours. |
| `PLUGIN_GITHUB_TOKEN` | None | A GitHub token for plugin installs and update checks, past GitHub's anonymous rate limit. |
| `PLUGIN_RUN_RETENTION_DAYS` | `7` | Days of plugin run history to keep. |

## Live updates

The web interface gets live updates (progress bars and notifications) over websockets.

| Variable | Default | What it does |
|---|---|---|
| `REVERB_PORT` | `36800` | The websocket server's port inside the container. The web server forwards `/app` to it, so it doesn't need publishing. |

**Test WebSocket** in **Settings → General** checks they're working.

## Web server

*(v1.0.0+)* The container's built-in web server (Caddy) always serves the app on `APP_PORT`. To put your own Nginx or Caddy in front, proxy to that port, as in the [fully external](../deployment/docker-compose.md#fully-external) setups. `NGINX_ENABLED`, `FPMPORT`, and `NGINX_READ_TIMEOUT` from 0.x are no longer used.

## Background workers

Jobs like syncs, probing, and recordings run on background workers. Each queue's most workers can be set with its `_MAX_PROCESSES` variable. Leave them unset to use the defaults.

| Queue | Variable | Handles | Default workers |
|---|---|---|---|
| General | `HORIZON_QUEUE_MAX_PROCESSES` | Syncs, imports, plugin runs, and most jobs | 2 |
| Schedules Direct | `HORIZON_SD_MAX_PROCESSES` | Schedules Direct imports | 1 |
| DVR | `HORIZON_DVR_MAX_PROCESSES` | Recording and post-processing | 4 |
| AIOStreams | `HORIZON_AIOSTREAMS_MAX_PROCESSES` | Finding AIOStreams streams | 2 |
| Cache | `HORIZON_CACHE_MAX_PROCESSES` | [Cached downloads](./cached-content.md) | 4 |

*(v1.0.0+)* The general queue starts with fewer workers than 0.x's 12, and adds them up to its most while jobs are waiting. If syncs queue up behind each other on a large install, raise `HORIZON_QUEUE_MAX_PROCESSES`. `HORIZON_QUEUE_MEMORY` (MB, default `512`) restarts a worker that grows past it. 0.x's `_MAX_JOBS`, `_MAX_TIME`, and per-queue `_MEMORY` variables are no longer used.

For example, `HORIZON_CACHE_MAX_PROCESSES=2` limits how many files download at once.

The DVR, Cache, AIOStreams, and Schedules Direct workers start only once there's work for them, and turning off the DVR or an [optional feature](#optional-features) stops its worker.
