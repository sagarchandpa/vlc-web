const title = document.querySelector("#track-title");
const elapsed = document.querySelector("#elapsed");
const duration = document.querySelector("#duration");
const seek = document.querySelector("#seek");
const volume = document.querySelector("#volume");
const volumeValue = document.querySelector("#volume-value");
const connectionStatus = document.querySelector("#connection-status");
const list = document.querySelector("#track-list");
const playlistStatus = document.querySelector("#playlist-status");
const playlistSearch = document.querySelector("#playlist-search");
const searchClearButton = document.querySelector("#search-clear");
const showCurrentTrackButton = document.querySelector("#show-current-track");
const previousButton = document.querySelector("#previous");
const playPauseButton = document.querySelector("#play-pause");
const nextButton = document.querySelector("#next");
const shuffleButton = document.querySelector("#shuffle-toggle");
const fullscreenButton = document.querySelector("#fullscreen-toggle");
const cropButton = document.querySelector("#crop-video");
const appFullscreenButton = document.querySelector("#app-fullscreen-toggle");
const pollRateSelect = document.querySelector("#poll-rate");
const mobilePlayerDock = document.querySelector("#mobile-player-dock");
const dockResizeHandle = document.querySelector("#dock-resize-handle");
const mobileDockMedia = window.matchMedia("(max-width: 600px)");
const dockHeightStorageKey = "vlc-web-mobile-dock-height";
const minDockHeight = 176;
let dockDrag = null;
function getMaxDockHeight() {
  return Math.max(minDockHeight, Math.floor(window.innerHeight * 0.78));
}
function setDockHeight(height, persist = false) {
  const max = getMaxDockHeight();
  const clamped = Math.max(minDockHeight, Math.min(max, Math.round(height)));
  document.documentElement.style.setProperty("--mobile-dock-height", `${clamped}px`);
  dockResizeHandle.setAttribute("aria-valuemin", String(minDockHeight));
  dockResizeHandle.setAttribute("aria-valuemax", String(max));
  dockResizeHandle.setAttribute("aria-valuenow", String(clamped));
  if (persist) window.localStorage.setItem(dockHeightStorageKey, String(clamped));
}
function syncDockHeight() {
  if (!mobileDockMedia.matches) {
    document.documentElement.style.removeProperty("--mobile-dock-height");
    return;
  }
  const savedHeight = Number(window.localStorage.getItem(dockHeightStorageKey));
  setDockHeight(Number.isFinite(savedHeight) && savedHeight >= minDockHeight ? savedHeight : 220);
}
syncDockHeight();
mobileDockMedia.addEventListener("change", syncDockHeight);
window.addEventListener("resize", () => {
  if (mobileDockMedia.matches) {
    const current = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--mobile-dock-height")) || 220;
    setDockHeight(current);
  }
});
dockResizeHandle.addEventListener("pointerdown", (event) => {
  if (!mobileDockMedia.matches || event.button !== 0) return;
  dockDrag = { pointerId: event.pointerId, startY: event.clientY, startHeight: mobilePlayerDock.getBoundingClientRect().height };
  dockResizeHandle.setPointerCapture(event.pointerId);
  event.preventDefault();
});
dockResizeHandle.addEventListener("pointermove", (event) => {
  if (!dockDrag || event.pointerId !== dockDrag.pointerId) return;
  setDockHeight(dockDrag.startHeight + dockDrag.startY - event.clientY);
});
function finishDockDrag(event) {
  if (!dockDrag || event.pointerId !== dockDrag.pointerId) return;
  const height = mobilePlayerDock.getBoundingClientRect().height;
  dockDrag = null;
  setDockHeight(height, true);
}
dockResizeHandle.addEventListener("pointerup", finishDockDrag);
dockResizeHandle.addEventListener("pointercancel", finishDockDrag);
dockResizeHandle.addEventListener("keydown", (event) => {
  if (!mobileDockMedia.matches) return;
  const current = mobilePlayerDock.getBoundingClientRect().height;
  const step = event.shiftKey ? 64 : 24;
  if (event.key === "ArrowUp") { event.preventDefault(); setDockHeight(current + step, true); }
  else if (event.key === "ArrowDown") { event.preventDefault(); setDockHeight(current - step, true); }
  else if (event.key === "Home") { event.preventDefault(); setDockHeight(minDockHeight, true); }
  else if (event.key === "End") { event.preventDefault(); setDockHeight(getMaxDockHeight(), true); }
});
let isSeekInteracting = false;
let isVolumeInteracting = false;
const shuffleMobileLayout = window.matchMedia("(max-width: 760px), (pointer: coarse)");
function syncShuffleVisibility() {
  const mobile = shuffleMobileLayout.matches;
  shuffleButton.hidden = mobile;
  if (mobile) shuffleButton.style.setProperty("display", "none", "important");
  else shuffleButton.style.removeProperty("display");
}
syncShuffleVisibility();
shuffleMobileLayout.addEventListener("change", syncShuffleVisibility);
let currentPlaylistId = null;

function formatTime(value) {
  const seconds = Math.max(0, Math.floor(Number(value) || 0));
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function setSliderFill(input, max) {
  const percentage = max > 0 ? (Number(input.value) / max) * 100 : 0;
  input.style.setProperty("--fill", `${percentage}%`);
}

function showConnectionError(message) {
  connectionStatus.textContent = message;
  connectionStatus.dataset.state = "error";
}

function setCurrentPlaylistItem(currentId) {
  if (currentId === undefined || currentId === null || currentId === "") return;
  const normalizedId = String(currentId).trim();
  currentPlaylistId = normalizedId;
  const rows = list.querySelectorAll(".track-item");
  for (const row of rows) {
    const isCurrent = row.dataset.vlcId === normalizedId;
    row.classList.toggle("current", isCurrent);
    if (isCurrent) row.setAttribute("aria-current", "true");
    else row.removeAttribute("aria-current");
  }
}

function volumePercent(rawVolume) {
  return Math.round((Number(rawVolume) / 256) * 100);
}

function updateShuffleControl(value) {
  const normalized = String(value).trim().toLowerCase();
  const enabled = value === true || value === 1 || normalized === "true" || normalized === "1";
  const label = enabled ? "Disable shuffle" : "Enable shuffle";
  shuffleButton.setAttribute("aria-pressed", String(enabled));
  shuffleButton.setAttribute("aria-label", label);
  shuffleButton.title = enabled ? "Shuffle on" : "Shuffle off";
}

function applyStatus(data) {
  const metadata = data.information?.category?.meta ?? {};
  const filename = metadata.filename || data.information?.title || "VLC is connected — no current media title";
  const state = data.state || "unknown state";
  const totalSeconds = Number(data.length) || 0;
  const currentSeconds = Number(data.time) || 0;
  const rawVolume = Number(data.volume);

  title.textContent = filename;
  setCurrentPlaylistItem(data.currentplid);
  if (!isSeekInteracting) elapsed.textContent = formatTime(currentSeconds);
  duration.textContent = formatTime(totalSeconds);

  seek.max = String(Math.max(totalSeconds, 1));
  if (!isSeekInteracting) {
    seek.value = String(Math.min(currentSeconds, totalSeconds || currentSeconds));
    seek.setAttribute("aria-valuetext", formatTime(currentSeconds));
    setSliderFill(seek, totalSeconds);
  }

  if (Number.isFinite(rawVolume)) {
    if (!isVolumeInteracting) {
      volume.value = String(Math.max(Number(volume.min), Math.min(rawVolume, Number(volume.max))));
      setSliderFill(volume, Number(volume.max));
    }
    if (!isVolumeInteracting) {
      const percentage = volumePercent(rawVolume);
      volumeValue.textContent = `${percentage}%`;
      volumeValue.value = `${percentage}%`;
      volume.setAttribute("aria-valuetext", `${percentage} percent`);
    }
  } else {
    volumeValue.textContent = "unavailable";
    volumeValue.value = "unavailable";
  }

  if (data.random !== undefined) updateShuffleControl(data.random);
  connectionStatus.textContent = `Connected · ${state}`;
  connectionStatus.dataset.state = "connected";
}

let statusRequestPromise = null;
async function refreshVlcStatus() {
  if (statusRequestPromise) return statusRequestPromise;
  statusRequestPromise = (async () => {
    try {
      const response = await fetch("/vlc/requests/status.json", { cache: "no-store" });
      if (!response.ok) {
        const reason = response.status === 401 || response.status === 403
          ? "VLC API authentication required"
          : `VLC API returned HTTP ${response.status}`;
        throw new Error(reason);
      }
      applyStatus(await response.json());
    } catch (error) {
      showConnectionError(error.message || "Could not reach VLC API");
    } finally {
      statusRequestPromise = null;
    }
  })();
  return statusRequestPromise;
}

async function sendSliderCommand(command, value) {
  try {
    const params = new URLSearchParams({ command, val: String(value) });
    const response = await fetch(`/vlc/requests/status.xml?${params}`, {
      method: "GET",
      cache: "no-store",
    });
    if (!response.ok) {
      throw new Error(`VLC ${command} command returned HTTP ${response.status}`);
    }
    const xml = new DOMParser().parseFromString(await response.text(), "application/xml");
    if (xml.querySelector("parsererror")) {
      throw new Error(`VLC returned invalid XML after the ${command} command`);
    }
    applyTransportResponse(xml);
  } catch (error) {
    console.error(`Could not send VLC ${command} command:`, error);
  } finally {
    // Let any status fetch that started before this command finish while the thumb is protected,
    // then fetch fresh status after clearing the interaction flag to avoid stale snap-back.
    if (statusRequestPromise) await statusRequestPromise;
    if (command === "seek") isSeekInteracting = false;
    if (command === "volume") isVolumeInteracting = false;
    await refreshVlcStatus();
  }
}

seek.addEventListener("input", () => {
  isSeekInteracting = true;
  const previewSeconds = Number(seek.value);
  elapsed.textContent = formatTime(previewSeconds);
  seek.setAttribute("aria-valuetext", formatTime(previewSeconds));
  setSliderFill(seek, Number(seek.max));
});
seek.addEventListener("change", () => {
  const durationSeconds = Number(seek.max);
  if (durationSeconds <= 0) {
    isSeekInteracting = false;
    return;
  }
  const percent = Math.max(0, Math.min(100, Math.round((Number(seek.value) / durationSeconds) * 100)));
  sendSliderCommand("seek", `${percent}%`);
});
volume.addEventListener("input", () => {
  isVolumeInteracting = true;
  const value = Math.round(Number(volume.value));
  const percentage = volumePercent(value);
  volumeValue.textContent = `${percentage}%`;
  volumeValue.value = `${percentage}%`;
  volume.setAttribute("aria-valuetext", `${percentage} percent`);
  setSliderFill(volume, Number(volume.max));
});
volume.addEventListener("change", () => {
  const value = Math.round(Number(volume.value));
  sendSliderCommand("volume", value);
});

const savedPollRate = window.localStorage.getItem("vlc-web-poll-rate");
const allowedPollRates = new Set(["1", "2", "3"]);
let pollRateSeconds = allowedPollRates.has(savedPollRate) ? Number(savedPollRate) : 2;
pollRateSelect.value = String(pollRateSeconds);
let pollTimer;
function scheduleStatusRefresh() {
  window.clearTimeout(pollTimer);
  pollTimer = window.setTimeout(async () => {
    await refreshVlcStatus();
    scheduleStatusRefresh();
  }, pollRateSeconds * 1000);
}
function startStatusRefresh() {
  window.clearTimeout(pollTimer);
  refreshVlcStatus().finally(scheduleStatusRefresh);
}
pollRateSelect.addEventListener("change", () => {
  const selected = pollRateSelect.value;
  if (!allowedPollRates.has(selected)) return;
  pollRateSeconds = Number(selected);
  window.localStorage.setItem("vlc-web-poll-rate", selected);
  scheduleStatusRefresh();
});
startStatusRefresh();

function renderSearchHighlight(row, originalName, query) {
  const label = row.querySelector(".track-name");
  if (!query) {
    label.textContent = originalName;
    return;
  }
  const foldedName = originalName.toLocaleLowerCase();
  const fragment = document.createDocumentFragment();
  let cursor = 0;
  let matchIndex = foldedName.indexOf(query, cursor);
  while (matchIndex !== -1) {
    if (matchIndex > cursor) fragment.append(document.createTextNode(originalName.slice(cursor, matchIndex)));
    const mark = document.createElement("mark");
    mark.className = "track-match";
    mark.textContent = originalName.slice(matchIndex, matchIndex + query.length);
    fragment.append(mark);
    cursor = matchIndex + query.length;
    matchIndex = foldedName.indexOf(query, cursor);
  }
  if (cursor < originalName.length) fragment.append(document.createTextNode(originalName.slice(cursor)));
  label.replaceChildren(fragment);
}

function filterPlaylistRows() {
  searchClearButton.hidden = playlistSearch.value.length === 0;
  const query = playlistSearch.value.trim().toLocaleLowerCase();
  const rows = Array.from(list.querySelectorAll(".track-item"));
  let visibleCount = 0;

  for (const row of rows) {
    const name = row.dataset.trackName || row.textContent;
    const matches = name.toLocaleLowerCase().includes(query);
    row.hidden = !matches;
    renderSearchHighlight(row, name, query);
    if (matches) visibleCount += 1;
  }

  if (!query) {
    playlistStatus.textContent = `${rows.length} ${rows.length === 1 ? "item" : "items"}`;
  } else if (visibleCount === 0) {
    playlistStatus.textContent = `No matches · ${rows.length} items`;
  } else {
    playlistStatus.textContent = `${visibleCount} of ${rows.length} items`;
  }
}

function getXmlItemName(item) {
  const attributeName = item.getAttribute("name");
  if (attributeName) return attributeName;
  return item.querySelector(":scope > content > name")?.textContent?.trim() || "Untitled item";
}

function updatePlayPauseControl(state) {
  const isPlaying = state === "playing";
  const icon = playPauseButton.querySelector("use");
  icon.setAttribute("href", isPlaying ? "#button-pause" : "#button-play");
  const label = isPlaying ? "Pause playback" : "Play playback";
  playPauseButton.setAttribute("aria-label", label);
  playPauseButton.title = label;
  playPauseButton.dataset.state = state || "unknown";
}

function updateFullscreenControl(isFullscreen) {
  fullscreenButton.querySelector("use").setAttribute(
    "href",
    isFullscreen ? "#exit-fullscreen" : "#fullscreen"
  );
  const label = isFullscreen ? "Exit fullscreen" : "Enter fullscreen";
  fullscreenButton.setAttribute("aria-label", label);
  fullscreenButton.title = label;
  fullscreenButton.dataset.state = String(isFullscreen);
}

function updateAppFullscreenButton() {
  const isFullscreen = Boolean(document.fullscreenElement);
  appFullscreenButton.querySelector("use").setAttribute("href", isFullscreen ? "#exit-fullscreen" : "#fullscreen");
  const label = isFullscreen ? "Exit app fullscreen" : "Enter app fullscreen";
  appFullscreenButton.setAttribute("aria-label", label);
  appFullscreenButton.title = label;
  appFullscreenButton.setAttribute("aria-pressed", String(isFullscreen));
}

async function toggleAppFullscreen() {
  if (document.fullscreenElement) {
    await document.exitFullscreen();
    return;
  }
  if (!document.fullscreenEnabled || !document.documentElement.requestFullscreen) {
    appFullscreenButton.title = "Fullscreen is not supported by this browser";
    return;
  }
  try {
    await document.documentElement.requestFullscreen({ navigationUI: "hide" });
  } catch (error) {
    // Some browsers reject the navigationUI option; retry the standard request.
    try {
      await document.documentElement.requestFullscreen();
    } catch (fallbackError) {
      console.warn("Could not enter browser fullscreen:", fallbackError || error);
      appFullscreenButton.title = "Could not enter fullscreen";
    }
  }
}

document.addEventListener("fullscreenchange", updateAppFullscreenButton);

function applyTransportResponse(xml) {
  const currentId = xml.querySelector("currentplid")?.textContent?.trim();
  setCurrentPlaylistItem(currentId);
  const state = xml.querySelector("state")?.textContent?.trim();
  if (state) updatePlayPauseControl(state);
  const random = xml.querySelector("random")?.textContent?.trim();
  if (random !== undefined) updateShuffleControl(random);
  return currentId;
}

let transportRequestInFlight = false;
async function sendTransportCommand(command, extraParams = {}) {
  if (transportRequestInFlight) return;
  transportRequestInFlight = true;
  for (const button of [previousButton, playPauseButton, nextButton, shuffleButton, cropButton, fullscreenButton]) {
    button.setAttribute("aria-busy", "true");
  }
  try {
    const params = new URLSearchParams({ command, ...extraParams });
    const response = await fetch(`/vlc/requests/status.xml?${params}`, { method: "GET", cache: "no-store" });
    if (!response.ok) {
      throw new Error(`VLC ${command} command returned HTTP ${response.status}`);
    }
    const xml = new DOMParser().parseFromString(await response.text(), "application/xml");
    if (xml.querySelector("parsererror")) {
      throw new Error("VLC returned invalid status XML after the transport command");
    }
    applyTransportResponse(xml);
    if (command === "fullscreen") {
      const reported = xml.querySelector("fullscreen")?.textContent?.trim().toLowerCase();
      const isFullscreen = reported === "true" || reported === "1"
        ? true
        : reported === "false" || reported === "0"
          ? false
          : fullscreenButton.dataset.state !== "true";
      updateFullscreenControl(isFullscreen);
    }
  } catch (error) {
    console.error(`Could not send VLC ${command} command:`, error);
  } finally {
    transportRequestInFlight = false;
    for (const button of [previousButton, playPauseButton, nextButton, shuffleButton, cropButton, fullscreenButton]) {
      button.removeAttribute("aria-busy");
    }
  }
}

async function playVlcTrack(trackId, row) {
  if (!/^\d+$/.test(trackId) || row.getAttribute("aria-busy") === "true") return;
  row.setAttribute("aria-busy", "true");
  try {
    const params = new URLSearchParams({ command: "pl_play", id: trackId });
    const response = await fetch(`/vlc/requests/status.xml?${params}`, { method: "GET", cache: "no-store" });
    if (!response.ok) {
      throw new Error(`VLC play command returned HTTP ${response.status}`);
    }

    const xml = new DOMParser().parseFromString(await response.text(), "application/xml");
    if (xml.querySelector("parsererror")) {
      throw new Error("VLC returned invalid status XML after the play command");
    }

    const currentId = applyTransportResponse(xml);
    if (currentId && currentId !== trackId) {
      console.warn(`VLC returned currentplid=${currentId} after pl_play id=${trackId}`);
    }
  } catch (error) {
    console.error("Could not play VLC playlist item:", error);
  } finally {
    row.removeAttribute("aria-busy");
  }
}

async function loadVlcPlaylist() {
  playlistStatus.textContent = "Loading playlist…";
  try {
    const response = await fetch("/vlc/requests/playlist_jstree.xml", { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`VLC playlist API returned HTTP ${response.status}`);
    }

    const xmlText = await response.text();
    const xml = new DOMParser().parseFromString(xmlText, "application/xml");
    if (xml.querySelector("parsererror")) {
      throw new Error("VLC returned invalid playlist XML");
    }

    const playlistNode = xml.querySelector('root > item > item[name="Playlist"]');
    if (!playlistNode) {
      throw new Error('Could not find the "Playlist" node in VLC playlist XML');
    }

    const tracks = Array.from(playlistNode.children).filter((node) =>
      node.localName === "item" && node.hasAttribute("uri")
    );
    const fragment = document.createDocumentFragment();

    for (const track of tracks) {
      const name = getXmlItemName(track);
      const row = document.createElement("li");
      row.className = "track-item";
      row.dataset.trackName = name;
      const label = document.createElement("span");
      label.className = "track-name";
      label.textContent = name;
      row.append(label);
      const trackDuration = Number(track.getAttribute("duration"));
      if (track.hasAttribute("duration") && Number.isFinite(trackDuration) && trackDuration > 0) {
        const durationLabel = document.createElement("span");
        durationLabel.className = "track-duration";
        durationLabel.textContent = formatTime(trackDuration);
        durationLabel.setAttribute("aria-label", `Duration ${formatTime(trackDuration)}`);
        row.append(durationLabel);
      }
      row.title = `Play ${name}`;
      row.setAttribute("role", "button");
      row.tabIndex = 0;
      const rawId = track.getAttribute("id") || "";
      const numericId = rawId.replace(/^plid_/, "");
      row.dataset.vlcId = numericId;
      row.setAttribute("aria-label", `Play ${name}`);
      row.addEventListener("click", () => playVlcTrack(numericId, row));
      row.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          playVlcTrack(numericId, row);
        }
      });
      if (track.getAttribute("current") === "current") {
        if (!currentPlaylistId) currentPlaylistId = numericId;
        row.classList.add("current");
        row.setAttribute("aria-current", "true");
      }
      fragment.append(row);
    }

    list.replaceChildren(fragment);
    if (currentPlaylistId) setCurrentPlaylistItem(currentPlaylistId);
    filterPlaylistRows();
  } catch (error) {
    list.replaceChildren();
    playlistStatus.textContent = "Playlist unavailable";
    console.error("Could not load VLC playlist XML:", error);
  }
}

async function showCurrentTrackInPlaylist() {
  showCurrentTrackButton.setAttribute("aria-busy", "true");
  try {
    await refreshVlcStatus();
    const currentRow = currentPlaylistId
      ? Array.from(list.querySelectorAll(".track-item"))
        .find((row) => row.dataset.vlcId === currentPlaylistId)
      : null;
    if (!currentRow) {
      playlistStatus.textContent = "Current track not found in playlist";
      return;
    }
    if (playlistSearch.value) {
      playlistSearch.value = "";
      filterPlaylistRows();
    }
    setCurrentPlaylistItem(currentPlaylistId);
    const listRect = list.getBoundingClientRect();
    const rowRect = currentRow.getBoundingClientRect();
    const rowTopInList = rowRect.top - listRect.top + list.scrollTop - list.clientTop;
    const centeredTop = rowTopInList - (list.clientHeight - currentRow.offsetHeight) / 2;
    const maxTop = list.scrollHeight - list.clientHeight;
    const top = Math.max(0, Math.min(maxTop, centeredTop));
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    list.scrollTo({ left: 0, top, behavior });
  } finally {
    showCurrentTrackButton.removeAttribute("aria-busy");
  }
}

loadVlcPlaylist();

const themeToggle = document.querySelector("#theme-toggle");
const themeLabel = document.querySelector("#theme-label");
const themeMeta = document.querySelector('meta[name="theme-color"]');
const savedTheme = window.localStorage.getItem("vlc-web-theme");
let currentTheme = savedTheme === "light" ? "light" : "dark";

function applyTheme(theme) {
  currentTheme = theme;
  document.documentElement.dataset.theme = theme;
  const isDark = theme === "dark";
  themeToggle.setAttribute("aria-pressed", String(!isDark));
  themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
  themeLabel.textContent = `${isDark ? "Light" : "Dark"} mode`;
  themeToggle.querySelector(".theme-icon").textContent = isDark ? "☀" : "☾";
  themeMeta.setAttribute("content", isDark ? "#15181d" : "#eeeeee");
}

applyTheme(currentTheme);
themeToggle.addEventListener("click", () => {
  const nextTheme = currentTheme === "dark" ? "light" : "dark";
  window.localStorage.setItem("vlc-web-theme", nextTheme);
  applyTheme(nextTheme);
});

playlistSearch.addEventListener("input", filterPlaylistRows);
searchClearButton.addEventListener("click", () => {
  playlistSearch.value = "";
  filterPlaylistRows();
  playlistSearch.focus();
});
const arrowCommitTimers = new WeakMap();
function adjustSliderFromArrow(slider, delta) {
  const min = Number(slider.min) || 0;
  const max = Number(slider.max) || 0;
  slider.value = String(Math.max(min, Math.min(max, Number(slider.value) + delta)));
  slider.dispatchEvent(new Event("input", { bubbles: true }));
  window.clearTimeout(arrowCommitTimers.get(slider));
  arrowCommitTimers.set(slider, window.setTimeout(() => {
    slider.dispatchEvent(new Event("change", { bubbles: true }));
  }, 180));
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const hasCommandModifier = event.ctrlKey || event.metaKey;

  if (hasCommandModifier && key === "k") {
    event.preventDefault();
    playlistSearch.focus();
    playlistSearch.select();
    return;
  }
  if (hasCommandModifier && key === "x") {
    event.preventDefault();
    playlistSearch.value = "";
    playlistSearch.focus();
    playlistSearch.dispatchEvent(new Event("input", { bubbles: true }));
    return;
  }

  const target = event.target;
  const isSearchFocused = target === playlistSearch;
  const isRangeSlider = target instanceof HTMLElement && (target === seek || target === volume);
  const isTyping = target instanceof HTMLElement && (
    target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) && !isRangeSlider
  );
  const arrowKey = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key);

  // Plain arrows remain media shortcuts even while search is focused. Modified arrows
  // (e.g. Ctrl+Left/Right) are left to the browser for caret navigation.
  if (arrowKey && !event.altKey && !event.ctrlKey && !event.metaKey && (!isTyping || isSearchFocused)) {
    event.preventDefault();
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      const volumeStep = Math.max(1, Math.round(256 * 0.05));
      adjustSliderFromArrow(volume, event.key === "ArrowUp" ? volumeStep : -volumeStep);
    } else {
      adjustSliderFromArrow(seek, event.key === "ArrowRight" ? 5 : -5);
    }
    return;
  }

  if (isTyping || event.altKey || event.ctrlKey || event.metaKey) return;

  if (key === "p" || key === "n" || key === "f" || key === "c" || key === " ") {
    if (event.repeat) return;
    event.preventDefault();
    if (key === "p") sendTransportCommand("pl_previous");
    else if (key === "n") sendTransportCommand("pl_next");
    else if (key === "f") sendTransportCommand("fullscreen");
    else if (key === "c") sendTransportCommand("key", { val: "crop" });
    else sendTransportCommand("pl_pause");
    return;
  }

  // Any other printable key starts/continues playlist search without requiring a click.
  if (event.key.length === 1) {
    event.preventDefault();
    const wasSearchFocused = document.activeElement === playlistSearch;
    const start = wasSearchFocused ? playlistSearch.selectionStart : playlistSearch.value.length;
    const end = wasSearchFocused ? playlistSearch.selectionEnd : playlistSearch.value.length;
    playlistSearch.focus();
    playlistSearch.setRangeText(event.key, start, end, "end");
    playlistSearch.dispatchEvent(new Event("input", { bubbles: true }));
  }
});

previousButton.addEventListener("click", () => sendTransportCommand("pl_previous"));
playPauseButton.addEventListener("click", () => sendTransportCommand("pl_pause"));
nextButton.addEventListener("click", () => sendTransportCommand("pl_next"));
shuffleButton.addEventListener("click", () => sendTransportCommand("pl_random"));
cropButton.addEventListener("click", () => sendTransportCommand("key", { val: "crop" }));

fullscreenButton.addEventListener("click", () => sendTransportCommand("fullscreen"));
appFullscreenButton.addEventListener("click", () => toggleAppFullscreen().catch((error) => {
  console.warn("Browser fullscreen toggle failed:", error);
}));
showCurrentTrackButton.addEventListener("click", showCurrentTrackInPlaylist);
