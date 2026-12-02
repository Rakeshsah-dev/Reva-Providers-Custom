My personal providers for the Vega app

<a href="https://vega.8man.in/add-source">
  <img width="341" height="56" alt="Click to Add Provider" src="https://github.com/user-attachments/assets/803654a2-12e4-4331-a835-cd4846e7a6ba" />
</a>

---


<a href="https://vega-app.in/donate">
  <img width="197" height="59" alt="Click to Add Provider" src="https://github.com/user-attachments/assets/4547c759-3561-4429-bd30-3ce7913a0a69" />
</a>


## DMCA Notice
We issue this notice to clarify that this repository operate like standard web browsers by retrieving video files from the Internet and do not, by themselves, contravene the Digital Millennium Copyright Act (17 U.S.C. §§ 1201–1205, 17 U.S.C. § 512) or other applicable law. Any content accessed through this addon is provided by third-party websites or file hosts and is not hosted, controlled, or maintained on this repository. Pursuant to the DMCA, copyright owners seeking removal of infringing material should follow the notice-and-takedown procedures set forth in 17 U.S.C. §§ 1201–1205, 17 U.S.C. § 512. If you believe any content accessed via the addon infringed intellectual property rights, please direct your complaints to the hosting websites or file hosts rather than to this repository.


## DRM streams

Providers can return `Stream.drm` for inline ClearKey or license-server DRM.
See [DRM configuration, examples, and platform limits](docs/provider-drm.md).


## Reva custom edition

This package includes the original Vega provider collection plus a single **Streambert** compatibility provider. The adapter uses Cinemeta for catalogue metadata and maps Streambert's documented player endpoints into Vega iframe streams. It does not embed the Electron desktop app, downloader, local library, or subtitle manager. Availability and playback depend on the third-party source websites and their compatibility with Vega's Android player.

Streambert is GPL-3.0 licensed. This integration is an independently written compatibility adapter; review the upstream licence and attribution requirements before redistributing modified builds. Upstream: https://github.com/truelockmc/streambert


## Reva custom edition

This package preserves the original Vega provider collection and adds one provider named **Streambert**. The adapter uses Cinemeta for catalogue metadata, episode listings and title IDs, then exposes Streambert's title-aware player endpoints as Vega iframe streams. It also attempts an AniList title match to offer Vidnest anime sub/dub streams for series.

This is a provider addon, not a port of the Streambert Electron application. Vega's provider interface does not expose Streambert's desktop download manager, local library, desktop settings UI or standalone subtitle manager. Playback and subtitle availability depend on each third-party player and compatibility with Reva's Android player.

Upstream project: https://github.com/truelockmc/streambert (GPL-3.0). The adapter in this package is independently implemented against the published source endpoint configuration; no Electron runtime or desktop application code is bundled. Review the upstream licence and applicable obligations before redistributing.
