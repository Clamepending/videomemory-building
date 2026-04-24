# VideoMemory Building

Repo-first BuildingHub package for VideoMemory.

Let coding agents create video monitors that wake their own Vibe Research sessions.

This package mirrors the reviewed BuildingHub manifest for `videomemory` and now also carries the standalone helper/runtime code for the building. BuildingHub still ingests only `buildinghub/building.json`, but reviewers and local Vibe Research installs can inspect and use the helper code in this repository directly.

## What It Connects

- VideoMemory ships standalone helper/runtime code in this repo under `tools/` and `bin/`.
- Tool surface: `VIBE_RESEARCH_VIDEOMEMORY_COMMAND`
- Tool surface: `URL`
- Tool surface: `vr-videomemory`
- Endpoint: none declared
- Capability: `VIBE_RESEARCH_VIDEOMEMORY_COMMAND`
- Capability: `URL`
- Capability: `vr-videomemory`

## Setup Expectations

1. Enable the building: Turn on camera monitors.
2. Save monitor variables: Set the service URL and provider agents should wake.
3. Grant camera access: Start a monitor and allow camera access when the browser asks.

## Safety Notes

- Keep secrets, tokens, private keys, account IDs, local-only data, transcripts, screenshots, and private user content out of this package repository and the BuildingHub catalog.
- BuildingHub ingests only the declarative manifest, but the helper/runtime code in this repo should still be reviewed like any other executable integration.
- No secret setup variables are declared in this manifest.

## Source Files

- `buildinghub/building.json` is the source manifest submitted to BuildingHub.
- `tools/videomemory-service.js` is the standalone VideoMemory runtime used by the repo-first package.
- `tools/vr-videomemory.js` and `bin/vr-videomemory` provide the standalone helper command.
- `assets/thumbnail.svg` is the catalog thumbnail.
- `docs/review-notes.md` records the review checklist for this version.

