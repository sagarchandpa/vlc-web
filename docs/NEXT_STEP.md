# Next step: verify playlist click-to-play

## Current state
- The app fetches VLC's `playlist_jstree.xml` once on page load and renders track names from the `Playlist` branch.
- The list is scrollable inside the viewport; the rest of the page does not scroll.
- Clicking a row, or activating it with Enter/Space, sends VLC's `pl_play` command for that playlist item.
- Playlist search filters the loaded rows locally; `Ctrl+K`/`Cmd+K` focuses search.
- Previous, play/pause, and next controls send `pl_previous`, `pl_pause`, and `pl_next` only when activated. Returned status XML updates current-row highlight and play/pause icon.
- Keyboard shortcuts: `P` = previous, `N` = next, `F` = fullscreen toggle, and Space = play/pause. They are ignored while typing in form/editable fields or when browser/system modifiers are held.
- Fullscreen uses VLC's verified `fullscreen` status.xml command; the icon switches between enter/exit fullscreen based on response state, with a local toggle fallback if the response omits that field.
- Status polling remains off. No recurring status requests or database are used.

## Verify
1. Open the app through Vite on port 5173 and hard-reload.
2. Verify search filtering and Ctrl+K/Cmd+K focus.
3. Test previous, play/pause, next, and playlist-row play; confirm the highlighted current row follows `currentplid`.
4. In Network, confirm transport requests happen only after a button or row activation; no periodic `status.json` requests should occur.
5. Confirm other controls remain inactive and only the playlist scrolls.

## Next
Choose the next interaction only after this transport group is verified. Before adding another VLC command, inspect its actual request and response in VLC's interface.
