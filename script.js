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

logVlcPlaylistJson();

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
