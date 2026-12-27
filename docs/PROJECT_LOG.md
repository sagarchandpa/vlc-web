# VLC Web project log

## Purpose
Build a separate VLC-inspired web interface powered by VLC's HTTP interface. Work in small, verified steps and understand the API before implementing behavior.

## Decisions
- Use plain JavaScript, HTML, CSS, and Vite.
- Read the live playlist from VLC; no database is needed for the current scope.
- Keep the playlist display read-only until a specific interaction is agreed and its VLC request is understood.
- Add interactions one at a time. Other player controls remain disconnected.
- Keep Watcher in review mode and inspect imported changes before committing.

## Progress
1. Built the VLC-inspired interface and dark/light theme (dark by default).
2. Connected read-only status UI during earlier development; status polling was later disabled while focusing on the playlist.
3. Inspected VLC's `playlist_jstree.xml` response and rendered track names from the `Playlist` branch. The `Media Library` branch and local file URIs are excluded. The current track is highlighted.
4. Made the layout full-width and viewport-height; the playlist list scrolls internally rather than scrolling the whole page.
5. Added playlist click-to-play using VLC's `pl_play` request. Rows also support Enter and Space; returned `currentplid` updates the current highlight. The user confirmed this works and committed/pushed the change.
6. Added client-side playlist search and `Ctrl+K` / `Cmd+K` focus shortcut. Search filters loaded names only; it does not request VLC again.
7. Added custom-icon previous, play/pause, and next controls. They issue `pl_previous`, `pl_pause`, and `pl_next` only on activation. Returned status XML updates the current track and play/pause icon. No periodic status polling was added.
8. Added `P` (previous) and `N` (next) keyboard shortcuts; typing fields and modifier combinations are ignored.
9. Added custom SVG fullscreen/exit-fullscreen control using VLC's verified `fullscreen` command and the `F` shortcut.
10. Added Space as a play/pause shortcut using the existing `pl_pause` command; typing fields and modifier combinations remain excluded.
11. Enabled configurable status.json refresh at 1, 2, or 3 seconds (2 seconds default, persisted locally). Live status refreshes displayed progress and volume.
12. Wired seek and volume sliders to user-observed VLC commands. Seek sends a rounded percentage; volume sends the raw integer. Changes commit on slider change/release, and status refresh reconciles afterward.
13. Added arrow-key controls: Left/Right seek in 5-second steps; Up/Down adjust volume by 5% of VLC's raw range. Key repeat works and commands are grouped after the key pauses.
14. Improved small-screen layout: status controls no longer overlap track metadata; transport and volume controls wrap into distinct responsive rows, with compact playlist spacing.
15. Removed the decorative volume speaker overlay and nonfunctional playlist tree disclosure chevrons; retained folder labels/icons.
16. Removed the decorative root folder and “Playlist” heading rows from the playlist panel; track list/search remain the functional content.
17. Removed the decorative per-track marker and reduced list indentation on desktop and mobile.
18. Removed the redundant footer tagline so the player/playlist layout can use the freed viewport space.
19. Removed nonfunctional eject, stop, shuffle, and video-view controls. On phones, the remaining working transport controls and volume slider now share a compact row.
20. Simplified playlist search: removed the external “Search tracks” label and Ctrl K badge; moved the shortcut hint into the input placeholder and preserved an accessible input label.
21. Fixed desktop player header clipping by reserving space for connection tools and allowing both metadata lines to fit. Scaled the decorative VLC cone to stay inside its control row rather than overlap the seek bar.
22. Simplified the volume readout to show only the numeric value, including during slider adjustment.
23. Removed the full-width theme bar and moved its compact sun/moon toggle into the left-side tool rail, returning vertical space to the player and playlist.
24. Removed the unused right-side grid gutter from desktop and responsive player layouts so the interface fills the available width.
25. Began the `v0.1.0-pre-redesign` visual refresh: replace the VLC-clone chrome with a modern dark/orange responsive player and playlist, using a neutral generated-style artwork tile. Preserve the verified VLC API behavior and omit unsupported navigation/actions.
26. Set the playlist heading and item count side by side on one row.
27. Added a dedicated mobile composition: featured now-playing card, scrollable playlist/search, and persistent bottom playback dock. Desktop layout remains unchanged.
28. Reduced only the mobile reserved dock clearance so the playlist card sits closer to the bottom player without changing desktop spacing.
29. Condensed the mobile top header: hide the logo/subtitle, keep the brand name on one line, and remove the visible Refresh label while retaining the interval selector. Desktop header remains unchanged.
30. Simplified the mobile header further: hide the brand name, put the live connection/playback state with a state-colored dot, refresh selector, and theme toggle on one horizontal row. Desktop remains unchanged.
31. Removed the duplicate mobile featured-track card because the persistent bottom player dock already shows the current media; this returns vertical space to the playlist.
32. Removed the visible “Playlist” heading and put the item count and search field on a single toolbar row in both desktop and mobile layouts.
33. Removed the duplicate VLC version/playback subtitle from track display so only the media name is shown. Increased mobile spacing within the transport buttons and gave the volume slider the remaining dock width after a compact gap.
34. Removed the orange glow from focused playlist search; keep only a restrained neutral focus border for keyboard visibility.
35. Removed the search field border/outline treatment on hover and focus; interaction feedback now comes from a subtle background shift only (with theme-appropriate colors).
36. Search improvements: update the current-row highlight from polled status `currentplid`, highlight matched text, route non-shortcut printable keys into search, and support Ctrl/Cmd+X to clear.
37. Removed the glow shadows from the primary play/pause button and header brand mark while preserving their solid accent fills.
38. Reduced mobile volume-slider width to about 40% of the control row and spaced the dock groups apart, preserving usable transport-button hit targets.
39. Made mobile transport-button gap responsive with `clamp(6px, 3vw, 12px)`, reaching 12px where the viewport allows and shrinking on narrow phones.
40. Added a persistent visible clear button whenever playlist search has text; it works independently of focus and suppresses the browser's inconsistent native search-clear affordance.
41. Made unmodified arrow-key seek/volume shortcuts work even while playlist search is focused; modified arrows remain available for caret navigation.
42. Added an icon-only button at the playlist toolbar's right edge to refresh current status, clear a filter if necessary, and scroll to the currently playing playlist row.
43. Replaced the toolbar refresh glyph with the supplied baseline-refresh SVG symbol.
44. Added right-aligned per-track duration labels on desktop from playlist XML; hide them on phones and allow horizontal swiping through long mobile titles.
45. The locate-current refresh action now resets the playlist's horizontal scroll to the far left after bringing the active row into view.

## Next
Verify the refreshed desktop and mobile layouts, all player controls, live status polling, search, and playlist interactions. The archived `v0.1.0-pre-redesign` milestone remains the rollback point before this redesign.

## Video crop cycling control (test implementation)
- Added a crop icon control and bound the `C` shortcut to VLC's HTTP hotkey simulation request: `command=key&val=key-crop`.
- The request follows VLC's documented `key-crop` hotkey identifier and the HTTP Lua interface's `key` command. This has not yet been tested against the user's VLC version/configuration; use the button or `C` and report whether VLC cycles its crop modes.
- `C` does not trigger while typing into an input/search, preserving text entry behavior.
- Follow-up correction: the HTTP Lua handler prepends `key-` to `val`; the parameter must therefore be `crop`, not `key-crop`. Sending `key-crop` formed the invalid hotkey name `key-key-crop`. Updated the button and `C` shortcut to send `val=crop`.

## VLC interface visibility test
- Added an experimental transport control that alternates the HTTP hotkey actions `intf-hide` and `intf-show` (`command=key&val=...`).
- This tests VLC's separate show/hide interface hotkeys; it does not claim to toggle the desktop Qt "Minimal Interface" menu action bound to Ctrl+H. VLC window/interface behavior depends on the active VLC UI and version.
- Expanded the interface test button to cycle through candidate action strings `intf-show`, `intf-hide`, `intf-toggle`, `minimal-view`, and `minimal-interface`. Only the first two are documented hotkey names; the rest are deliberate exploratory probes, and HTTP 200 does not establish that VLC recognized an action.
- Removed the experimental interface/minimal-view test button, its icon, and its JavaScript probes at the user's request because it caused horizontal scrolling. Crop cycling remains in place.
