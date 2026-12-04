The Club is called 'Rochford Running Club' also referred to as 'RRC'

## Updating the public standings page ("update the public page")
The public site (https://steve-rush.github.io/RRC-GrandPrix/) is `docs/index.html`, served by GitHub Pages from `main`. Rebuild it from the app's live data like this:

1. Read all four collections of the app artifact (slug `94wWh1vCfRsQogTFCgoWnR`, URL https://claude.ai/artifact/94wWh1vCfRsQogTFCgoWnR): `gp`, `members`, `events`, `results`. Use whichever tool the session has:
   - **ArtifactData** (preferred): `action` `list`, the artifact URL, `query` `{"limit":1000}`, and `out_dir` `<scratchpad>/snap` for every collection. It saves `<scratchpad>/snap/<collection>/<id>.json` itself; nothing to copy.
   - **`mcp__claude-artifacts__db_list`**: `limit` 1000, following `nextCursor` until it is empty. Save each collection's document lines exactly as returned (one JSON object per line, without the wrapper tags) to `<scratchpad>/snap/<collection>.jsonl`.
2. **Never put these files in the repo**: they hold full names, ages and times.
3. Run `node tools/build-public.js <scratchpad>/snap`. It runs the app's own `publicPageHTML()` in headless Chromium and prints `updated` or `unchanged` (only the timestamp would differ). It refuses to publish an empty snapshot.
4. If `updated`: commit only `docs/index.html` with the message "Update public standings – <date>", and push it straight to `main`. The user has given standing permission for this. If `unchanged`, don't commit anything.
