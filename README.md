# VideoMemory Building

Repo-first BuildingHub package for VideoMemory.

Let coding agents create video monitors that wake their own Vibe Research sessions.

This package mirrors the reviewed BuildingHub manifest for `videomemory`. Installing the building contributes setup guidance, Agent Town placement metadata, and agent-facing capability notes only. It does not grant credentials, run service actions, or install executable code from this repository.

## What It Connects

- VideoMemory is mirrored from the Vibe Research building catalog as manifest-only setup metadata.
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
- Treat this repository as declarative metadata. Executable helpers belong in separately reviewed integrations.
- No secret setup variables are declared in this manifest.

## Source Files

- `buildinghub/building.json` is the source manifest submitted to BuildingHub.
- `assets/thumbnail.svg` is the catalog thumbnail.
- `docs/review-notes.md` records the review checklist for this version.


