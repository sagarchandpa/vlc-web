const sampleTracks = [
  "2 States — Mast Magan 8K Video Song — Arijit Singh — Alia Bhatt — Arjun Kapoor — Shankar",
  "4K Remastered — Bimar Dil — Mika Singh — Neha Kakkar — Pagalpanti",
  "4K Remastered — If You Hold My Hand — Varun Dhawan — Shraddha Kapoor — ABCD 2",
  "4K Remastered — Cheez Badi — Kiara Advani — Mustafa — Neha Kakkar",
  "4K Remastered — Yeh Fitoor Mera — Katrina Kaif — Aditya Roy Kapur",
  "8K Remastered — Ek Do Teen Full Song — Jacqueline Fernandez — Baaghi 2",
  "8K Remastered — Arijit Singh Milne Hai Mujhse Aayi — Aashiqui 2",
  "8K Remastered — Baby Bring It On — Nora Fatehi — Divyenndu — Madgaon Express",
  "8K Remastered — Ek Toh Kum Zindagani — Nora Fatehi — Marjaavaan",
  "8K Remastered — Hale Dil — Emraan Hashmi — Jacqueline Fernandez",
  "8K Remastered — Jumme Ki Raat — Jacqueline Fernandez — Salman Khan",
  "8K Remastered — Lagdi Lahore Di — Nora Fatehi — Guru Randhawa"
];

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

function renderSamplePlaylist() {
  const fragment = document.createDocumentFragment();
  for (const trackName of sampleTracks) {
    const item = document.createElement("li");
    item.className = "track-item";
    item.textContent = trackName;
    item.title = "Sample row — live VLC playlist integration is a later step";
    fragment.append(item);
  }
  list.replaceChildren(fragment);
  playlistStatus.textContent = "sample playlist";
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

let requestInFlight = false;
async function refreshVlcStatus() {
  if (requestInFlight) return;
  requestInFlight = true;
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
    requestInFlight = false;
  }
}

renderSamplePlaylist();
refreshVlcStatus();
window.setInterval(refreshVlcStatus, 2000);
