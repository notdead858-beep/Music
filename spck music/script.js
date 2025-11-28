// Deezer API qua RapidAPI – nghe preview 30 giây có CORS, không lỗi

const API_KEY = "72047b0df9msh510904971ddd7d7p156150jsnd9173a0602fa";
const API_HOST = "deezerdevs-deezer.p.rapidapi.com"; // host chuẩn của API

const songGrid = document.querySelector(".song-grid");
const audio = new Audio();
const currentTitle = document.getElementById("current-title");
const currentArtist = document.querySelector(".artist");
const currentCover = document.querySelector(".player-left img");

let playlist = [];       // ✅ thêm danh sách bài hát
let currentIndex = 0;    // ✅ chỉ số bài hiện tại
let isPlaying = false;   // ✅ trạng thái phát

async function loadSongs(query = "vpop") {
  songGrid.innerHTML = `<p style="color:#bbb">Đang tải bài hát...</p>`;

  try {
    const res = await fetch(
      `https://${API_HOST}/search?q=${encodeURIComponent(query)}`,
      {
        method: "GET",
        headers: {
          "x-rapidapi-key": API_KEY,
          "x-rapidapi-host": API_HOST,
        },
      }
    );

    if (!res.ok) {
      throw new Error(`API trả về lỗi ${res.status}: ${res.statusText}`);
    }

    const data = await res.json();
    const tracks = data.data;
    playlist = tracks; // ✅ lưu danh sách bài hát toàn cục để next được

    if (!tracks || tracks.length === 0) {
      songGrid.innerHTML = `<p style="color:#bbb">Không tìm thấy bài hát nào 😔</p>`;
      return;
    }

    songGrid.innerHTML = "";
    tracks.slice(0, 12).forEach((track, index) => {
      const title = track.title;
      const artist = track.artist.name;
      const cover = track.album.cover_medium;
      const preview = track.preview;

      const song = document.createElement("article");
      song.classList.add("song-item");
      song.innerHTML = `
        <img src="${cover}" alt="Album cover">
        <h4>${title}</h4>
        <p>${artist}</p>
      `;

      // ✅ khi click chọn bài hát
      song.addEventListener("click", () => {
        currentIndex = index; // lưu lại vị trí bài hiện tại
        playTrack(currentIndex);
      });

      songGrid.appendChild(song);
    });
  } catch (err) {
    console.error("⚠️ Lỗi khi tải bài hát:", err);
    songGrid.innerHTML = `<p style="color:#bbb">Không thể tải bài hát.<br>${err.message}</p>`;
  }
}

// ✅ Hàm phát bài hát (dùng lại cho Next)
function playTrack(index) {
  const track = playlist[index];
  if (!track || !track.preview) {
    alert("Bài hát này không có bản nghe thử 😔");
    return;
  }

  audio.src = track.preview;
  audio.play();
  isPlaying = true;

  currentTitle.textContent = track.title;
  currentArtist.textContent = track.artist.name;
  currentCover.src = track.album.cover_medium;

  const playBtn = document.getElementById("play-btn");
  playBtn.classList.replace("bi-play-circle-fill", "bi-pause-circle-fill");
}

// Sự kiện tìm kiếm
document.getElementById("search").addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    const query = e.target.value.trim();
    if (query) loadSongs(query);
  }
});

// Tải mặc định khi mở trang
loadSongs("top hits");


// ==================== 🎧 CÁC NÚT ĐIỀU KHIỂN ====================
const playBtn = document.getElementById("play-btn");
const seekBtn = document.getElementById("seek-btn");
const nextBtn = document.getElementById("prev-btn");

// ✅ Nút Play / Pause
playBtn.addEventListener("click", () => {
  if (!audio.src) return;
  if (isPlaying) {
    audio.pause();
    isPlaying = false;
    playBtn.classList.replace("bi-pause-circle-fill", "bi-play-circle-fill");
  } else {
    audio.play();
    isPlaying = true;
    playBtn.classList.replace("bi-play-circle-fill", "bi-pause-circle-fill");
  }
});

// ✅ Nút tua nhanh 10 giây
seekBtn.addEventListener("click", () => {
  if (audio.src) {
    audio.currentTime = Math.min(audio.duration, audio.currentTime + 10);
  }
});

// ✅ Nút Next bài
nextBtn.addEventListener("click", () => {
  if (playlist.length > 0) {
    currentIndex = (currentIndex + 1) % playlist.length;
    playTrack(currentIndex);
  } else {
    alert("Chưa có danh sách bài hát để next!");
  }
});

// ✅ Tự động chuyển bài khi hết preview
audio.addEventListener("ended", () => {
  if (playlist.length > 0) {
    currentIndex = (currentIndex + 1) % playlist.length;
    playTrack(currentIndex);
  }
});
