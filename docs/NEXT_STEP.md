# Next step: verify playlist click-to-play

## Current state
- The app fetches VLC's `playlist_jstree.xml` once on page load and renders track names from the `Playlist` branch.
- The list is scrollable inside the viewport; the rest of the page does not scroll.
- Clicking a row, or activating it with Enter/Space, sends VLC's `pl_play` command for that playlist item.
- The response's `currentplid` updates the current-track highlight. A mismatch is logged to DevTools Console.
- Playlist search filters the already-loaded rows locally; it does not make another VLC request. `Ctrl+K` focuses the search field.
- Other playback controls remain disconnected. There is no recurring playlist polling or database.

## Verify
1. Open the app through Vite on port 5173 and hard-reload.
2. Type part of a track name and confirm the list filters and the count updates; clear the query to restore all rows.
3. Press `Ctrl+K` and confirm focus moves to the search field.
4. Click a track and verify VLC plays it and the highlight follows `currentplid`.
5. Confirm Enter/Space activation still works, other controls remain inactive, and only the playlist scrolls.

## Next
After verification, choose one additional interaction at a time. Before adding another VLC command, inspect its actual request and response in VLC's interface.
