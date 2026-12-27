const songs = [
  { title: "Morning Steps", artist: "Demo Synth", src: "songs/morning-steps.wav" },
  { title: "River Walk", artist: "Demo Synth", src: "songs/river-walk.wav" },
  { title: "Night Lights", artist: "Demo Synth", src: "songs/night-lights.wav" }
];

const $ = id => document.getElementById(id);
const audio = $("audio");
let index = 0;

function formatTime(sec) {
  if (!Number.isFinite(sec)) return "0:00";
  return `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
}

function renderPlaylist() {
  $("playlist").innerHTML = "";
  songs.forEach((song, i) => {
    const li = document.createElement("li");
    li.textContent = `${song.title} - ${song.artist}`;
    li.tabIndex = 0;
    li.className = i === index ? "active" : "";
    li.onclick = () => { loadSong(i); audio.play(); };
    li.onkeydown = e => { if (e.key === "Enter") li.click(); };
    $("playlist").appendChild(li);
  });
}

function loadSong(i) {
  index = (i + songs.length) % songs.length;   // wraps around both ends
  const song = songs[index];
  audio.src = song.src;
  $("title").textContent = song.title;
  $("artist").textContent = song.artist;
  $("progress").value = 0;
  $("current").textContent = $("duration").textContent = "0:00";
  renderPlaylist();
}

function changeSong(step) {
  const wasPlaying = !audio.paused;
  loadSong(index + step);
  if (wasPlaying) audio.play();
}

function togglePlay() {
  audio.paused ? audio.play() : audio.pause();
}

function setPlaying(playing) {
  $("play").textContent = playing ? "Pause" : "Play";
  $("disc").classList.toggle("playing", playing);
}

$("play").onclick = togglePlay;
$("prev").onclick = () => changeSong(-1);
$("next").onclick = () => changeSong(1);
audio.onplay = () => setPlaying(true);
audio.onpause = () => setPlaying(false);
audio.onloadedmetadata = () => $("duration").textContent = formatTime(audio.duration);
audio.ontimeupdate = () => {
  $("current").textContent = formatTime(audio.currentTime);
  if (audio.duration) $("progress").value = audio.currentTime / audio.duration * 100;
};
audio.onended = () => {
  if ($("autoplay").checked) { loadSong(index + 1); audio.play(); }
  else setPlaying(false);
};

$("progress").oninput = e => {
  if (audio.duration) audio.currentTime = e.target.value / 100 * audio.duration;
};
$("volume").oninput = e => audio.volume = e.target.value;

$("files").onchange = e => {
  for (const file of e.target.files) {
    songs.push({ title: file.name.replace(/\.[^.]+$/, ""), artist: "My device", src: URL.createObjectURL(file) });
  }
  renderPlaylist();
};

document.addEventListener("keydown", e => {
  if (e.target.matches("input, button")) return;
  if (e.code === "Space") { e.preventDefault(); togglePlay(); }
  if (e.code === "ArrowRight") changeSong(1);
  if (e.code === "ArrowLeft") changeSong(-1);
});

audio.volume = $("volume").value;
loadSong(0);
