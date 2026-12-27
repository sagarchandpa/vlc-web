const title = document.querySelector("#track-title");
const subtitle = document.querySelector("#track-subtitle");
const mobileTitle = document.querySelector("#mobile-track-title");
const mobileSubtitle = document.querySelector("#mobile-track-subtitle");
const elapsed = document.querySelector("#elapsed");
const duration = document.querySelector("#duration");
const seek = document.querySelector("#seek");
const volume = document.querySelector("#volume");
const volumeValue = document.querySelector("#volume-value");
const connectionStatus = document.querySelector("#connection-status");
const list = document.querySelector("#track-list");
const playlistStatus = document.querySelector("#playlist-status");
const playlistSearch = document.querySelector("#playlist-search");
const previousButton = document.querySelector("#previous");
const playPauseButton = document.querySelector("#play-pause");
const nextButton = document.querySelector("#next");
const fullscreenButton = document.querySelector("#fullscreen-toggle");
const pollRateSelect = document.querySelector("#poll-rate");
let isSeekInteracting = false;
let isVolumeInteracting = false;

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

function applyStatus(data) {
  const metadata = data.information?.category?.meta ?? {};
  const filename = metadata.filename || data.information?.title || "VLC is connected — no current media title";
  const version = data.version ? `VLC ${data.version}` : "VLC";
  const state = data.state || "unknown state";
  const totalSeconds = Number(data.length) || 0;
  const currentSeconds = Number(data.time) || 0;
  const rawVolume = Number(data.volume);

  title.textContent = filename;
  subtitle.textContent = `${version} · ${state}`;
  mobileTitle.textContent = filename;
  mobileSubtitle.textContent = `${version} · ${state}`;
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
      volumeValue.textContent = String(rawVolume);
      volumeValue.value = String(rawVolume);
    }
  } else {
    volumeValue.textContent = "unavailable";
    volumeValue.value = "unavailable";
  }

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
  volumeValue.textContent = String(value);
  volumeValue.value = String(value);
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

function filterPlaylistRows() {
  const query = playlistSearch.value.trim().toLocaleLowerCase();
  const rows = Array.from(list.querySelectorAll(".track-item"));
  let visibleCount = 0;

  for (const row of rows) {
    const matches = row.textContent.toLocaleLowerCase().includes(query);
    row.hidden = !matches;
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

function applyTransportResponse(xml) {
  const currentId = xml.querySelector("currentplid")?.textContent?.trim();
  if (currentId) {
    const currentRow = Array.from(list.querySelectorAll(".track-item"))
      .find((item) => item.dataset.vlcId === currentId);
    for (const item of list.querySelectorAll(".track-item")) {
      item.classList.remove("current");
      item.removeAttribute("aria-current");
    }
    if (currentRow) {
      currentRow.classList.add("current");
      currentRow.setAttribute("aria-current", "true");
    }
  }
  const state = xml.querySelector("state")?.textContent?.trim();
  if (state) updatePlayPauseControl(state);
  return currentId;
}

let transportRequestInFlight = false;
async function sendTransportCommand(command) {
  if (transportRequestInFlight) return;
  transportRequestInFlight = true;
  for (const button of [previousButton, playPauseButton, nextButton]) {
    button.setAttribute("aria-busy", "true");
  }
  try {
    const params = new URLSearchParams({ command });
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
    for (const button of [previousButton, playPauseButton, nextButton]) {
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
      row.textContent = name;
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
        row.classList.add("current");
        row.setAttribute("aria-current", "true");
      }
      fragment.append(row);
    }

    list.replaceChildren(fragment);
    filterPlaylistRows();
  } catch (error) {
    list.replaceChildren();
    playlistStatus.textContent = "Playlist unavailable";
    console.error("Could not load VLC playlist XML:", error);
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
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    playlistSearch.focus();
    playlistSearch.select();
    return;
  }

  const target = event.target;
  const arrowKey = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key);
  const isRangeSlider = target instanceof HTMLElement && (target === seek || target === volume);
  const isTyping = target instanceof HTMLElement && (
    target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) && !isRangeSlider
  );
  if (event.altKey || event.ctrlKey || event.metaKey || isTyping) return;

  if (arrowKey) {
    event.preventDefault();
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      // Five percent of VLC's 0–256 raw volume range per key step.
      const volumeStep = Math.max(1, Math.round((Number(volume.max) - Number(volume.min)) * 0.05));
      adjustSliderFromArrow(volume, event.key === "ArrowUp" ? volumeStep : -volumeStep);
    } else {
      // Seek in five-second steps; clamp at the current media boundaries.
      adjustSliderFromArrow(seek, event.key === "ArrowRight" ? 5 : -5);
    }
    return;
  }

  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (key === "p") {
    event.preventDefault();
    sendTransportCommand("pl_previous");
  } else if (key === "n") {
    event.preventDefault();
    sendTransportCommand("pl_next");
  } else if (key === "f") {
    event.preventDefault();
    sendTransportCommand("fullscreen");
  } else if (key === " ") {
    event.preventDefault();
    sendTransportCommand("pl_pause");
  }
});

previousButton.addEventListener("click", () => sendTransportCommand("pl_previous"));
playPauseButton.addEventListener("click", () => sendTransportCommand("pl_pause"));
nextButton.addEventListener("click", () => sendTransportCommand("pl_next"));
fullscreenButton.addEventListener("click", () => sendTransportCommand("fullscreen"));
