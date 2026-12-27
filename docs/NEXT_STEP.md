# Next step: verify the responsive redesign

## Current behavior preserved
- Playlist loading from VLC's `playlist_jstree.xml`, local filtering, Ctrl/Cmd+K search focus, and click/keyboard row play.
- Previous, play/pause, next, fullscreen, Space/P/N/F and arrow-key shortcuts.
- Configurable status polling (1/2/3 seconds, 2 seconds default), progress seeking, and volume adjustment.
- No database, no exposed local file URIs, and no unsupported Network/More/settings navigation.

## Verify
1. Open with Vite at `http://localhost:5173` while VLC's HTTP interface is available.
2. Check desktop and phone widths: header, player card, playlist toolbar, list, and internal scrolling should fit without overlap or clipping. On phones, confirm the compact player dock stays fixed at the bottom without covering the last rows, and horizontally swipe the playlist to inspect long filenames.
3. Confirm track name, elapsed/duration, volume, and current-row highlight update from status JSON. Verify playlist row lengths appear on desktop and stay hidden on mobile.
4. Search a partial name and verify matched text is highlighted. Type outside the field to start search; Ctrl/Cmd+X clears it; Ctrl/Cmd+K focuses/selects it.
5. Filter out the current item, press the icon-only locate-current button, and verify it refreshes status, clears the filter, and scrolls/highlights the current row.
5. Test previous/play/pause/next/fullscreen controls, playlist click-to-play, seek, and volume.
6. Test shortcuts: Space (play/pause), P (previous), N (next), F (fullscreen), arrows (seek/volume even with search focused), Ctrl/Cmd+K, and Ctrl/Cmd+X. Modified arrows should still move the search caret.
7. Switch dark/light themes and confirm the selected theme persists after reload.
8. In DevTools Network, confirm status JSON uses the selected cadence and API calls remain routed through Vite's `/vlc` proxy.

## Recovery
The complete pre-redesign checkpoint is `v0.1.0-pre-redesign` (`docs/MILESTONES.md` and the companion recovery ZIP). Keep it intact until the redesign is verified and accepted.
