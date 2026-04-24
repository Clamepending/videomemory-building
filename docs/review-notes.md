# Review Notes

## Version 0.1.0

- Package type: repo-first BuildingHub manifest.
- Building id: `videomemory`.
- Trust lane: helper-command.
- Category: Vibe Research.
- External code in this repository: standalone VideoMemory helper/runtime under `tools/` and `bin/`.
- Credentials: names and setup expectations only; no secret values.
- Source snapshot: central BuildingHub manifest plus this package repository's `buildinghub/building.json`.

## Reviewer Checklist

- Confirm the manifest stays declarative and does not include install scripts or executable snippets.
- Confirm any sensitive actions are described with explicit credential, approval, scope, or guardrail expectations.
- Confirm the package repo URL, thumbnail URL, and BuildingHub snapshot match this submitted version.
- Confirm no secrets, local user paths, transcripts, account data, or private content are committed.
