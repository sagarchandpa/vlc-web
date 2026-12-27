# Next step: verify playlist click-to-play

## Current state
- The app fetches VLC's `playlist_jstree.xml` once on page load and renders track names from the `Playlist` branch.
- The list is scrollable inside the viewport; the rest of the page does not scroll.
- Clicking a row, or activating it with Enter/Space, sends VLC's `pl_play` command for that playlist item.
- Playlist search filters the loaded rows locally; `Ctrl+K`/`Cmd+K` focuses search.
- Previous, play/pause, and next controls send `pl_previous`, `pl_pause`, and `pl_next` only when activated. Returned status XML updates current-row highlight and play/pause icon.
- Keyboard shortcuts: `P` = previous, `N` = next, `F` = fullscreen toggle, Space = play/pause, Left/Right = seek ±5 seconds, and Up/Down = volume ±5% of the raw range. They are ignored in text/editable fields or when browser/system modifiers are held.
- Fullscreen uses VLC's verified `fullscreen` status.xml command; the icon switches between enter/exit fullscreen based on response state, with a local toggle fallback if the response omits that field.
- Status JSON polling is enabled immediately on load and repeats at the selected 1, 2, or 3 second cadence (default 2 seconds, remembered in local storage). The selector resets the schedule without overlapping recurring fetches.
- Status polling updates displayed title, playback state, elapsed/duration, progress fill, and VLC's reported volume. Seek and volume sliders send their observed commands on change/release and reconcile after a status response.

## Verify
1. Open the app through Vite on port 5173 and hard-reload.
2. Verify search filtering and Ctrl+K/Cmd+K focus.
3. Test previous, play/pause, next, and playlist-row play; confirm the highlighted current row follows `currentplid`.
4. In Network, confirm `status.json` refreshes at the chosen interval and never overlap.
5. Drag and keyboard-adjust the progress slider; verify `command=seek` uses the corresponding percentage.
6. Drag and keyboard-adjust volume; verify `command=volume` uses the slider's integer value.
7. Confirm an in-progress drag is not overwritten by polling, and that the next status response reconciles the values.
8. Confirm remaining unimplemented controls stay inactive and only the playlist scrolls.
9. Check a narrow phone viewport: status selector must not overlap title/subtitle, transport buttons and volume must fit without clipping, and playlist search/list must remain usable.
10. Check desktop/tablet widths around 900–1000px: title/subtitle must not overlap connection tools or clip vertically; the decorative cone must stay within the control row and clear the seek bar.

## Next
Verify seeking and volume interaction before selecting the next feature. Inspect actual VLC requests before adding any further commands.
