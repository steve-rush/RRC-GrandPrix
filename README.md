# RRC Grand Prix 2027

Results and standings tracker for the Rochford Running Club (RRC) Grand Prix.

- Live page: https://claude.ai/artifact/94wWh1vCfRsQogTFCgoWnR (artifact slug `4155ef4b-0e6c-4728-a380-142c16860d5e`)
- Source: `app/index.html` (the app) and `app/age-tables.js` (WMA 2025 road age-grading factors, from github.com/AlanLyttonJones/Age-Grade-Tables)

## Scoring
- Race result: `10% × age grade % + series fixed points`.
- parkrun: `10% × age grade % + venue points` (Hockley Woods 3, Southend 2, Chalkwell Beach 2, other 1), plus the special bonus only when run at the special venue on a special parkrun date. The defaults are the last Saturday of each month, Apr–Nov, at Hockley Woods. On the Events page you can add specials on any date (Saturday or not, even outside the season), give them an optional name (e.g. Christmas Day), change their date or venue, or remove them. Removing a special only drops its bonus; results are kept.
- Each series counts a member's best N scores. If "count all" is ticked for a series and the member ran every event held so far in it, every score counts.
- All values (fixed points, best N, venue points, bonus, special dates/venues, season dates) are editable in the app's Settings and Events tabs; scores recalculate immediately.
- Finish Line Frolic is multi-distance: each result records the distance run (5–45 km), and the age grade uses that distance. It has its own fixed points by distance, rounding down: up to 10 km 5, 10 km up to a half marathon 15, half marathon or further 30 (editable in Settings → Finish Line Frolic points).
- Events: 10K, half marathon and Other events races can have an entry link (shown as "Enter here" in an Entry information column). Crown and Phoenix each have one series info link, set on the Events page and shown as an Info button by the series heading. Both appear on the public page; only http/https links are accepted.
- Each series has a short name (Settings) used on buttons and column headings; left blank it uses the default (Crown, Phoenix, …) or the series name if that has been changed. Series tables number their events (Event 1, 2, …) in date order, matching the No. column in Events; hover a heading for the full name. The 10K and half marathon pages instead show a summary table (races run, best effort and its points, total), the attendance table, and a "Results by event" table listing every result with its race and points, filterable by event and sortable by date or points. Their attendance tables list only races that have been attended. The Frolic table has a Distance column showing how far each runner went. Crown, Phoenix, 10K and Half standings also show an attendance table: every event in the series with the number of men, women and members in total who ran it. Click No., Men, Women or Total to sort it (10K and Half have no No. column); 10K and Half start sorted by total (most attended first), Crown and Phoenix by date.
- Standings show gold, silver and bronze trophies next to the top 3 men and top 3 women in each table.
- Age is fixed per member for the year. Age grade is calculated from time, gender, age and distance (log interpolation for non-standard distances). A typed age grade (e.g. parkrun's own) overrides the calculation.

## Importing
Import results tab: pick one event (race or parkrun Saturday) and paste a results table or CSV with `name, time`; or pick "Several events" and use a CSV with `event, date, name, time, venue, age grade` (event names as in the Events list; `parkrun` + date for parkruns; dates as `DD/MM/YYYY` or `YYYY-MM-DD`). Every row is checked before saving, and re-imports replace rather than duplicate.

For parkrun, choose "parkrun on a date from the paste or typed" (the default) and paste the whole consolidated club report page: each member's venue comes from the report's parkrun headings, using the words before "parkrun" (e.g. "Hockley Woods parkrun" → Hockley Woods, "Thurrock parkrun, Orsett Heath" → Thurrock), and the date from the report itself (or type any date, even one outside the season list). Only people already in Members are imported. Exact name matches are ticked to import; close matches (same surname with a similar or nickname first name, e.g. Stephen / Steve, or a one-letter surname difference with the same first name) are shown as Likely or Possible with suggested members, unticked until you check and tick Import. Confirmed close matches are remembered as an "also known as" name on the member (editable in Members → Edit), so they match exactly next time. Everyone else is counted and ignored.

## Members
Members tab: **Results** on a member's row (or the Member results dropdown) lists every event they've run, grouped by series, with time, age grade, points and whether each score counts. Sort by clicking the Name, Gender, Age, Results or Points headings. "Import or export members" takes CSV or spreadsheet rows (`First name, Last name, Gender, Age`), checks each row (New / Update / No change / Problem) before saving, and matches existing members by name so their results stay linked. Export copies the list as CSV in the same format.

## parkrun stats
parkrun stats tab: members who've run a parkrun, total runs, venues visited and Saturdays with club runners; the top 10 parkrunners, ranked by total parkruns, with runs at each Settings venue, Other (runs anywhere else) and Venues (different parkruns visited); a top 10 for each Settings venue (ties included in all top 10s); a sortable venue table (members, runs, venue points, last visit, the fastest member there on that last visit, and the fastest time recorded there by any member over all dates with the date it was run; ties are all shown, with times in the app but not on the public page); and club runners per Saturday.

## Public standings (GitHub Pages)
Settings → Public standings page → **Copy public standings page** produces a standalone HTML page with surnames shortened to an initial and points only. It lives in `docs/index.html`, which GitHub Pages serves at https://steve-rush.github.io/RRC-GrandPrix/. See [docs/README.md](docs/README.md) for updating it.

## GitHub
Repo: https://github.com/steve-rush/RRC-GrandPrix (public). `app/` is the admin app source (the live app and its data stay on claude.ai), `docs/` is the public page. After changing `app/`, republish the artifact and commit and push. Club data is not in the repo; back it up from Settings → Show backup JSON, and if you save backups in this folder put them in `backups/` (git-ignored, because they hold full names and times).

## Data
Stored in the artifact's database: `gp/settings`, `members/*`, `events/*`, `results/<eventId>` (parkrun dates use `pr-YYYY-MM-DD`). Back up from Settings → Show backup JSON.

## Republishing
Edit the files in `app/`, then republish both files to the same artifact slug.
