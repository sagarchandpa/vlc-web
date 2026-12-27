# Next step: verify the responsive redesign

## Current behavior preserved
- Playlist loading from VLC's `playlist_jstree.xml`, local filtering, Ctrl/Cmd+K search focus, and click/keyboard row play.
- Previous, play/pause, next, fullscreen, Space/P/N/F and arrow-key shortcuts.
- Configurable status polling (1/2/3 seconds, 2 seconds default), progress seeking, and volume adjustment.
- No database, no exposed local file URIs, and no unsupported Network/More/settings navigation.

## Verify
1. Open with Vite at `http://localhost:5173` while VLC's HTTP interface is available.
2. Check desktop and phone widths: brand/status header, player card, playlist search, list, and internal scrolling should fit without overlap or clipping. On phones, confirm the featured track card stays above the list and the compact player dock remains fixed at the bottom without covering the last rows.
3. Confirm title/subtitle, elapsed/duration, and volume update from status JSON.
4. Test previous/play/pause/next/fullscreen controls, search, playlist click-to-play, seek, and volume.
5. Test shortcuts: Space (play/pause), P (previous), N (next), F (fullscreen), arrows (seek/volume), and Ctrl/Cmd+K (search focus). Text input should not trigger transport keys.
6. Switch dark/light themes and confirm the selected theme persists after reload.
7. In DevTools Network, confirm status JSON uses the selected cadence and API calls remain routed through Vite's `/vlc` proxy.

## Recovery
The complete pre-redesign checkpoint is `v0.1.0-pre-redesign` (`docs/MILESTONES.md` and the companion recovery ZIP). Keep it intact until the redesign is verified and accepted.
