# Week 02: Weather & Study Planner

A small browser app with a simulated weather panel and a study task list. No build step, no npm packages, no API keys.

## How to run
Requires Python 3 (for the local server) and, for the unit tests, Node 18+.

    cd week-02
    python -m http.server 8000
    # open http://localhost:8000

Notes:
- Use a server: `fetch` of local files does not work from `file://`.
- Stop the server with Ctrl + C. Run the same command again to restart it.
- On Windows, if `python` is not recognised, use `py -m http.server 8000`.

Unit tests: `node tests/tasks.test.js` (expects 11 PASS lines).

## Simulated weather
Weather comes from fixture files in `data/` (`hyderabad.json`, `london.json`), not a live service, so everything works offline without API keys. A 600 ms delay is added so the loading indicator is visible. `malformed.json` and the non-existent `missing.json` are selectable under "Error tests" to trigger the error state; **Retry** re-runs the request.

Optional challenge (not done): a real weather API must be called from a small server-side proxy that holds the key, never from browser code.

## Files
- `index.html`, `style.css`, `app.js`: the interface
- `tasks.js`: pure functions (filter, create, toggle, delete, safe parse)
- `data/`: weather fixtures (`hyderabad.json`, `london.json`, `malformed.json`)
- `tests/tasks.test.js`: unit tests
- `screenshots/`: evidence for the tests below

## Why two tasks can share a name but not an ID
A name is just text the user typed; people can legitimately repeat "Read chapter 1". An ID identifies one specific task. If IDs repeated, deleting or toggling by ID would hit the wrong task (or several). IDs are generated with `crypto.randomUUID()` (with a fallback) once at creation and never change, so they stay valid when the list is filtered or reordered. Index positions would not.

## Safety
Task text is rendered with `textContent`, never `innerHTML`, so `<script>` or `<img onerror>` input shows as plain text. Only task data (id, name, done) goes into localStorage. Invalid stored JSON falls back to an empty list.

## Test table
| # | Test | Expected | Observed |
|---|------|----------|----------|
| 1 | Select Hyderabad / London | Spinner, then weather text | Spinner shown briefly, then weather text displayed. Network: 200. |
| 2 | Select "Malformed JSON file" | Error "Weather file is not valid JSON." + Retry button | Red error message and Retry button shown. |
| 3 | Select "Missing file" | Error mentioning HTTP 404 + Retry button | Red error with HTTP 404 and Retry button. Server terminal logged 404. |
| 4 | Click Retry on an error | Spinner shows again, request re-runs | Spinner reappeared and the request ran again. |
| 5 | Add blank / spaces-only task | Rejected with message, list unchanged | Message "Enter a task name before adding."; nothing added. Unit test PASS. |
| 6 | Add "Math" twice | Both added, different IDs | Two "Math" rows; Local Storage shows different IDs (see screenshot 2). |
| 7 | Delete one "Math" | Only that one is removed | Only the chosen task was removed. |
| 8 | Filter all/open/completed | Correct subset; original array unchanged | Each filter showed the right tasks. Unit tests PASS. |
| 9 | Add `<b>hi</b>` | Shown literally, not bold | Tags displayed as plain text, not bold. |
| 10 | Add a task and refresh | Task is still there | Task persisted after refresh. |
| 11 | In DevTools set `localStorage["week02.tasks"]="{bad"` and reload | App loads with empty list, no crash | Empty list shown; no red errors in Console. |

Unit test result: 11 of 11 PASS.

## Screenshots
Weather error (missing file):
![Weather error](screenshots/1-weather-error.png)

Local Storage: same name, different IDs:
![Local Storage IDs](screenshots/2-local-storage-ids.png)

App working:
![App working](screenshots/3-app-working.png)

Malformed JSON error:
![Malformed JSON](screenshots/4-malformed-json.png)

## Dependencies
- Python 3 (only for the local server: `python -m http.server 8000`)
- Node.js 18+ (only for the unit tests)
- A modern browser (tested in Microsoft Edge)
- No npm packages, no API keys

## Limitations
- Weather is simulated from fixture files; it does not reflect real conditions.
- Only two cities are supported.
- Tasks are stored per browser in localStorage, so they are not shared between devices or browsers.
- Browser behaviour was tested manually; only the task functions have automated tests.
- The optional real weather API challenge was not attempted.

## Key observations
1. `fetch()` does not work from `file://`, so a local server is needed to load the fixtures.
2. Two tasks named "Math" had different IDs, so deleting or toggling one never affected the other.
3. Corrupted data in localStorage did not crash the app because the parse is wrapped in `try/catch` and falls back to an empty list.