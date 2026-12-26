const title = document.querySelector("#track-title");
const subtitle = document.querySelector("#track-subtitle");
const elapsed = document.querySelector("#elapsed");
const duration = document.querySelector("#duration");
const seek = document.querySelector("#seek");
const volume = document.querySelector("#volume");
const volumeValue = document.querySelector("#volume-value");
const connectionStatus = document.querySelector("#connection-status");
const list = document.querySelector("#track-list");
const playlistStatus = document.querySelector("#playlist-status");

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
  elapsed.textContent = formatTime(currentSeconds);
  duration.textContent = formatTime(totalSeconds);

  seek.max = String(Math.max(totalSeconds, 1));
  seek.value = String(Math.min(currentSeconds, totalSeconds || currentSeconds));
  setSliderFill(seek, totalSeconds);

  if (Number.isFinite(rawVolume)) {
    volume.value = String(Math.max(Number(volume.min), Math.min(rawVolume, Number(volume.max))));
    volumeValue.textContent = `${rawVolume} (VLC value)`;
    volumeValue.value = `${rawVolume} (VLC value)`;
    setSliderFill(volume, Number(volume.max));
  } else {
    volumeValue.textContent = "unavailable";
    volumeValue.value = "unavailable";
  }

  connectionStatus.textContent = `Connected · ${state}`;
  connectionStatus.dataset.state = "connected";
}

function flattenPlaylist(node, entries = []) {
  if (!node || typeof node !== "object") return entries;
  if (node.type === "leaf") {
    entries.push(node);
    return entries;
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) flattenPlaylist(child, entries);
  }
  return entries;
}

function renderPlaylist(entries) {
  const fragment = document.createDocumentFragment();
  for (const track of entries) {
    const item = document.createElement("li");
    item.className = `track-item${track.current ? " selected" : ""}`;
    item.textContent = track.name || "Untitled media";
    item.title = track.name || "Untitled media";
    if (track.current) {
      item.setAttribute("aria-current", "true");
    }
    fragment.append(item);
  }
  list.replaceChildren(fragment);
  playlistStatus.textContent = `${entries.length} item${entries.length === 1 ? "" : "s"} · live VLC playlist`;
}

let statusRequestInFlight = false;
async function refreshVlcStatus() {
  if (statusRequestInFlight) return;
  statusRequestInFlight = true;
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
    statusRequestInFlight = false;
  }
}

let playlistRequestInFlight = false;
async function refreshVlcPlaylist() {
  if (playlistRequestInFlight) return;
  playlistRequestInFlight = true;
  try {
    const response = await fetch("/vlc/requests/playlist.json", { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`VLC playlist API returned HTTP ${response.status}`);
    }
    const playlist = await response.json();
    renderPlaylist(flattenPlaylist(playlist));
  } catch (error) {
    playlistStatus.textContent = error.message || "Could not load VLC playlist";
  } finally {
    playlistRequestInFlight = false;
  }
}

async function logVlcPlaylistJson() {
  try {
    const response = await fetch("/vlc/requests/playlist.json", { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`VLC playlist API returned HTTP ${response.status}`);
    }
    console.log(await response.json());
  } catch (error) {
    console.error("Could not fetch VLC playlist JSON:", error);
  }
}

renderSamplePlaylist();
refreshVlcStatus();
logVlcPlaylistJson();
window.setInterval(refreshVlcStatus, 2000);
window.setInterval(refreshVlcPlaylist, 5000);
