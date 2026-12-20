const tracks = [
  { title: "2 States — Mast Magan 8K Video Song — Arijit Singh — Alia Bhatt — Arjun Kapoor — Shankar", subtitle: "2 States (4K_60FPS).webm", duration: 276 },
  { title: "4K Remastered — Bimar Dil — Mika Singh — Neha Kakkar — Pagalpanti", subtitle: "Bimar Dil (4K_HD).webm", duration: 238 },
  { title: "4K Remastered — If You Hold My Hand — Varun Dhawan — Shraddha Kapoor — ABCD 2", subtitle: "If You Hold My Hand (4K_60FPS).webm", duration: 251 },
  { title: "4K Remastered — Cheez Badi — Kiara Advani — Mustafa — Neha Kakkar", subtitle: "Cheez Badi (4K_60FPS).webm", duration: 224 },
  { title: "4K Remastered — Yeh Fitoor Mera — Katrina Kaif — Aditya Roy Kapur", subtitle: "Yeh Fitoor Mera (4K_60FPS).webm", duration: 264 },
  { title: "8K Remastered — Ek Do Teen Full Song — Jacqueline Fernandez — Baaghi 2", subtitle: "Ek Do Teen (4K_60FPS).webm", duration: 241 },
  { title: "8K Remastered — Arijit Singh Milne Hai Mujhse Aayi — Aashiqui 2", subtitle: "Milne Hai Mujhse Aayi (4K_60FPS).webm", duration: 247 },
  { title: "8K Remastered — Baby Bring It On — Nora Fatehi — Divyenndu — Madgaon Express", subtitle: "Baby Bring It On (4K_60FPS).webm", duration: 233 },
  { title: "8K Remastered — Ek Toh Kum Zindagani — Nora Fatehi — Marjaavaan", subtitle: "Ek Toh Kum Zindagani (4K_60FPS).webm", duration: 219 },
  { title: "8K Remastered — Hale Dil — Emraan Hashmi — Jacqueline Fernandez", subtitle: "Hale Dil (4K_60FPS).webm", duration: 256 },
  { title: "8K Remastered — Jumme Ki Raat — Jacqueline Fernandez — Salman Khan", subtitle: "Jumme Ki Raat (4K_60FPS).webm", duration: 231 },
  { title: "8K Remastered — Lagdi Lahore Di — Nora Fatehi — Guru Randhawa", subtitle: "Lagdi Lahore Di (4K_60FPS).webm", duration: 243 }
];

const list = document.querySelector("#track-list");
const title = document.querySelector("#track-title");
const subtitle = document.querySelector("#track-subtitle");
const elapsed = document.querySelector("#elapsed");
const duration = document.querySelector("#duration");
const seek = document.querySelector("#seek");
const playButton = document.querySelector("#play-pause");
const volume = document.querySelector("#volume");
const volumeValue = document.querySelector("#volume-value");
const status = document.querySelector("#playlist-status");

let currentTrack = 0;
let isPlaying = true;
let playbackTimer;
let currentSeconds = 68;

function formatTime(seconds) {
  const safeSeconds = Math.max(0, Math.floor(Number(seconds) || 0));
  return `${String(Math.floor(safeSeconds / 60)).padStart(2, "0")}:${String(safeSeconds % 60).padStart(2, "0")}`;
}

function updateSeekFill(input) {
  const percent = input.max ? (Number(input.value) / Number(input.max)) * 100 : 0;
  input.style.setProperty("--fill", `${percent}%`);
}

function renderPlaylist() {
  list.replaceChildren();
  tracks.forEach((track, index) => {
    const item = document.createElement("li");
    item.className = `track-item${index === currentTrack ? " selected" : ""}`;
    item.textContent = track.title;
    item.tabIndex = 0;
    item.setAttribute("role", "button");
    item.setAttribute("aria-current", index === currentTrack ? "true" : "false");
    item.addEventListener("click", () => selectTrack(index));
    item.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectTrack(index);
      }
    });
    list.append(item);
  });
  status.textContent = `${tracks.length} item${tracks.length === 1 ? "" : "s"}`;
}

function updatePlaybackDisplay() {
  const track = tracks[currentTrack];
  currentSeconds = Math.min(currentSeconds, track.duration);
  title.textContent = track.title;
  subtitle.textContent = track.subtitle;
  duration.textContent = formatTime(track.duration);
  elapsed.textContent = formatTime(currentSeconds);
  seek.max = String(track.duration);
  seek.value = String(currentSeconds);
  updateSeekFill(seek);
  playButton.textContent = isPlaying ? "Ⅱ" : "▶";
  playButton.setAttribute("aria-label", isPlaying ? "Pause" : "Play");
  playButton.title = isPlaying ? "Pause" : "Play";
}

function selectTrack(index) {
  if (!tracks.length) return;
  currentTrack = (index + tracks.length) % tracks.length;
  currentSeconds = 0;
  isPlaying = true;
  updatePlaybackDisplay();
  renderPlaylist();
}

function setPlaying(playing) {
  isPlaying = playing;
  window.clearInterval(playbackTimer);
  if (isPlaying) {
    playbackTimer = window.setInterval(() => {
      if (currentSeconds >= tracks[currentTrack].duration) {
        selectTrack(currentTrack + 1);
        return;
      }
      currentSeconds += 1;
      updatePlaybackDisplay();
    }, 1000);
  }
  updatePlaybackDisplay();
}

document.querySelector("#previous").addEventListener("click", () => selectTrack(currentTrack - 1));
document.querySelector("#next").addEventListener("click", () => selectTrack(currentTrack + 1));
playButton.addEventListener("click", () => setPlaying(!isPlaying));
document.querySelector("#stop").addEventListener("click", () => {
  setPlaying(false);
  currentSeconds = 0;
  updatePlaybackDisplay();
});
document.querySelector("#eject").addEventListener("click", () => {
  window.alert("Demo only: media files are not connected in this prototype.");
});
document.querySelector("#shuffle").addEventListener("click", (event) => {
  event.currentTarget.classList.toggle("is-on");
});
document.querySelector("#shuffle-list").addEventListener("click", () => {
  tracks.sort(() => Math.random() - 0.5);
  currentTrack = 0;
  currentSeconds = 0;
  updatePlaybackDisplay();
});
document.querySelector("#clear-list").addEventListener("click", () => {
  window.alert("Demo only: playlist editing is not enabled yet.");
});
seek.addEventListener("input", () => {
  currentSeconds = Number(seek.value);
  elapsed.textContent = formatTime(currentSeconds);
  updateSeekFill(seek);
});
volume.addEventListener("input", () => {
  volumeValue.value = `${volume.value}%`;
  volumeValue.textContent = `${volume.value}%`;
  updateSeekFill(volume);
});

updatePlaybackDisplay();
renderPlaylist();
updateSeekFill(volume);
setPlaying(true);
