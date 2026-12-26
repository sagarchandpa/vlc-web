# Next step: verify playlist click-to-play

## Current state
- The app fetches VLC's `playlist_jstree.xml` once on page load and renders the track names from the `Playlist` branch.
- The list is scrollable inside the viewport; the rest of the page does not scroll.
- Clicking a row, or activating it with Enter/Space, sends VLC's `pl_play` command for that playlist item.
- The response's `currentplid` is used to update the current-track highlight. A mismatch is logged to DevTools Console.
- Other playback controls remain disconnected. There is no recurring playlist polling or database.

## Verify
1. Open the app through Vite on port 5173 and hard-reload.
2. In DevTools Network, click a track and verify a GET request to `/vlc/requests/status.xml?command=pl_play&id=<numeric-id>` returns success.
3. Confirm VLC starts the requested track and the highlighted current row follows the response's `currentplid`.
4. Confirm keyboard activation with Enter and Space.
5. Confirm other controls remain inactive and only the playlist scrolls.

## Next
After verification, choose one additional interaction at a time. Before adding another VLC command, inspect its actual request and response in VLC's interface.
