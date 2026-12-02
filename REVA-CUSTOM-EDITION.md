# Reva Providers — Custom Edition

- Original Vega provider folders, manifest entries, assets and existing `dist/` builds are preserved.
- Adds exactly one provider: `Streambert` (`streambert`).
- Streambert catalogue and metadata are provided by Cinemeta.
- Stream playback is returned as Vega `iframe` streams.
- Includes nine title-aware Streambert player endpoints, plus Vidnest anime sub/dub when AniList returns a title match.
- No GitHub fork or hosted repository is required to use the ZIP as a local provider package. A hosted manifest is still required if the Reva app is configured to load providers only from a remote URL.

## Known limitations

Streambert is an Electron desktop application. Its downloader, offline library, download queue, desktop subtitle manager, UI, and Electron IPC are not provider features and cannot be moved into this Vega provider addon. Individual third-party players may block embedded playback, change their endpoints, or behave differently on Android. This package does not bypass DRM, paywalls, authentication, or regional restrictions.

## Upstream

Streambert: https://github.com/truelockmc/streambert (GPL-3.0). This adapter was written independently to fit the Vega provider interface.
