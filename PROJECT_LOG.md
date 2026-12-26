# VLC Web project log

## Purpose
Build a separate web interface inspired by VLC's web interface, powered by VLC's HTTP interface. Work in small, verified steps and learn the API before implementing behavior.

## Decisions
- Keep the existing interface and evolve it incrementally.
- Use plain JavaScript, HTML, CSS, and Vite for local development.
- Access VLC through the local Vite `/vlc` proxy targeting `http://localhost:8080`.
- Keep Watcher in review mode; inspect imported changes before committing.
- Do not add playlist interactions until their API behavior is understood and explicitly requested.

## Progress
1. Created the VLC-inspired interface prototype.
2. Connected the UI to VLC `status.json` for read-only current media, state, time, and volume display.
3. Current step: make one request to `playlist.json` and print the parsed response in the browser console only. The visible playlist remains sample content.

## Next
Inspect the console output and verify it matches VLC's JSON response. After that, decide together whether and how to render playlist items.
