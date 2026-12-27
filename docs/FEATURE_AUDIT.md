# Feature audit: uploaded prototype vs live remote

## What the uploaded original actually does
The uploaded `index.html` / `script.js` is a visual prototype, not a working VLC remote:
- It hard-codes 12 sample tracks and uses a local JavaScript timer to simulate playback.
- Previous/next and stop change that local demo state; volume and seek only change the page UI.
- Eject and clear-list show demo alerts; shuffle toggles a CSS state or randomly reorders the local sample array.
- Side-rail controls (media info, audio, repeat, equalizer, tools, playlist actions/history) have no real VLC behavior.

So those buttons look like missing features, but they were placeholders rather than VLC functionality.

## Working features in the current app
- Reads the live `Playlist` branch from VLC; does not expose playlist file URIs.
- Plays a selected playlist row through VLC; previous, next, play/pause, and fullscreen use observed commands.
- Live title, state, time, duration, volume, and current-row ID update from status JSON at the chosen 1/2/3-second cadence.
- Search filters locally, highlights matches, accepts typing without first clicking, clears with Ctrl/Cmd+X, and can jump to the current track.
- Progress seek and volume changes use the observed VLC requests.
- Keyboard controls: P/N/F/Space, arrows for seek/volume, Ctrl/Cmd+K search focus.
- Responsive desktop/mobile layout, bottom mobile player dock, theme toggle, and Vite LAN access from a phone.

## Useful next features to consider

### Low risk: use data already returned
1. **Show each playlist item's duration.** The existing playlist XML has a `duration` attribute; the uploaded `playlist.json` also shows duration values. This can be displayed as a right-aligned length without another VLC request or exposing the URI.
2. **Show an explicit “playing” badge/animation on the current row.** The current-row state already updates from `currentplid`; this would be a visual enhancement only.
3. **Optional playlist sorting (name or duration).** Can be client-side over the already-fetched list; should not reorder VLC's actual playlist unless the user asks.

### API features: observe VLC first
The prototype suggests Stop, repeat, shuffle, add/open, clear/remove, and queue actions. Before implementing any of them, capture the actual request and response from VLC's interface. Do not wire demo-only buttons or guess commands. Adding/opening local media also needs care to avoid exposing local file URIs.

## Completed after audit
Added right-aligned desktop durations from each playlist item's existing `duration` field, kept them hidden on mobile, and enabled horizontal swipe/scroll on the mobile list so long filenames can be read. No new endpoint is used.

## Recommended next step
Pick one API-backed action (for example Stop or repeat) only after observing the exact request and response in VLC's Network panel. The original uploaded Stop/shuffle/eject behavior was simulated and should not be treated as evidence for VLC command URLs.
