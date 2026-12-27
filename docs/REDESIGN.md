# Responsive redesign notes

## Direction
Use the supplied reference as visual direction: a clean desktop/mobile media UI with a charcoal surface, restrained orange accent, rounded cards, clearly grouped controls, and a scrolling playlist. This is an adaptation for the existing web remote, not a pixel-for-pixel copy.

## Scope retained
- Existing playlist, search, VLC status polling, playback transport, fullscreen, seek, volume, and shortcuts.
- Existing status refresh interval choices and dark/light theme.
- Generic CSS artwork tile because playlist/status data does not currently provide album art.

## Explicitly out of scope
- New Network, More, source browsing, settings, or fake navigation buttons.
- Album-art URL lookup, local-file URI exposure, and database persistence.
- New VLC commands beyond the observed commands already documented in `VLC_API_NOTES.md`.

## Responsive structure
- Shared top bar: brand, connection/state, refresh cadence, theme toggle.
- Player card: generic artwork, track title/status, time/progress, transport, volume.
- Playlist card: title/count, search, internally scrolling track rows.
- On mobile, a featured current-track card sits above the scrollable playlist; the full transport/progress/volume controls form a persistent bottom player dock. Track list scrolling remains isolated within the playlist panel.
- Unsupported Network/More bottom-nav tabs from the visual reference are intentionally omitted; the current interface exposes only working functionality.

## Milestone / rollback
The prior UI is saved as `v0.1.0-pre-redesign`. See `MILESTONES.md` for tag instructions and the archived snapshot.
