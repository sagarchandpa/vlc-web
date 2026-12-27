# Project milestones

## `v0.1.0-pre-redesign`

- **Checkpoint date:** 2026-12-20
- **Purpose:** Preserve the working interface before the planned major redesign.
- **Recovery artifact:** `vlc-web-v0.1.0-pre-redesign.zip`

### Included state
- Vite-powered, responsive VLC web interface with dark/light theme.
- Playlist loading, local search, and click-to-play.
- Previous/next/play-pause/fullscreen controls with keyboard shortcuts.
- Live status refresh configurable at 1, 2, or 3 seconds (2 seconds default).
- Seek and volume sliders with observed VLC commands and arrow-key adjustment.
- Compact mobile layout and recently refined player/playlist spacing.

### Git tag
Create the annotated tag in the user's local Git repository at this checkpoint:

```powershell
git tag -a v0.1.0-pre-redesign -m "Working interface before major redesign"
git push origin v0.1.0-pre-redesign
```

The workspace copy used to build the recovery archive is not itself a Git repository, so it cannot create or push the tag on the user's remote. If the latest milestone files are not committed locally yet, commit them first, then create and push the tag.
