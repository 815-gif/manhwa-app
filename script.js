/* ================================
   ESTADO GLOBAL
================================ */
let manhwas = JSON.parse(localStorage.getItem("manhwas")) || [];
let selectedIndex = null;
let editIndex = null;
let selectedGenres = [];

/* ================================
   ELEMENTOS
================================ */
const library = document.getElementById("library");
const modal = document.getElementById("modal");
const detailModal = document.getElementById("detailModal");
const stats = document.getElementById("stats");

const themeSelector = document.getElementById("themeSelector");

/* ================================
   SONIDOS
================================ */
const sounds = {
  tap: new Audio("sounds/tap.mp3"),
  fav: new Audio("sounds/fav.mp3"),
  open: new Audio("sounds/open.mp3")
};

function play(sound) {
  if (sounds[sound]) {
    sounds[sound].currentTime = 0;
    sounds[sound].play();
  }
}

/* ================================
   TEMA
================================ */
const savedTheme = localStorage.getItem("theme") || "sakura";
document.documentElement.setAttribute("data-theme", savedTheme);
themeSelector.value = savedTheme;

themeSelector.addEventListener("change", e => {
  play("tap");
  const theme = e.target.value;
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);
});

/* ================================
   MODALES
================================ */
document.getElementById("addBtn").onclick = () => {
  play("tap");
  openAdd();
};

function openAdd() {
  resetForm();
  modal.style.display = "block";
}

function closeModal() {
  modal.style.display = "none";
}

function closeDetail() {
  detailModal.style.display = "none";
}

/* ================================
   CRUD MANHWA
================================ */
function saveManhwa() {
  play("tap");

  const manhwa = {
    img: img.value || "https://via.placeholder.com/300x450",
    name: name.value,
    author: author.value,
    artist: artist.value,
    rating: rating.value,
    current: Number(current.value) || 0,
    total: Number(total.value) || 0,
    status: status.value,
    genres: [...selectedGenres],
    favorite: false
  };

  manhwas.push(manhwa);
  localStorage.setItem("manhwas", JSON.stringify(manhwas));
  closeModal();
  render();
}

function openEdit() {
  play("tap");
  const m = manhwas[selectedIndex];
  editIndex = selectedIndex;

  img.value = m.img;
  name.value = m.name;
  author.value = m.author;
  artist.value = m.artist;
  rating.value = m.rating;
  current.value = m.current;
  total.value = m.total;
  status.value = m.status;

  selectedGenres = [...m.genres];
  document.querySelectorAll(".chips span").forEach(span => {
    span.classList.toggle("active", selectedGenres.includes(span.textContent));
  });

  document.getElementById("formTitle").textContent = "Editar Manhwa";
  document.getElementById("editBtn").style.display = "block";

  closeDetail();
  modal.style.display = "block";
}

function updateManhwa() {
  play("tap");
  const m = manhwas[editIndex];

  m.img = img.value;
  m.name = name.value;
  m.author = author.value;
  m.artist = artist.value;
  m.rating = rating.value;
  m.current = Number(current.value);
  m.total = Number(total.value);
  m.status = status.value;
  m.genres = [...selectedGenres];

  localStorage.setItem("manhwas", JSON.stringify(manhwas));
  closeModal();
  render();
}

/* ================================
   DETALLES
================================ */
function openDetail(i) {
  play("open");
  selectedIndex = i;
  const m = manhwas[i];

  dImg.src = m.img;
  dName.textContent = m.name;
  dAuthor.textContent = m.author;
  dArtist.textContent = m.artist;
  dRating.textContent = m.rating || "—";
  dStatus.textContent = m.status;

  updateChapterInfo();
  detailModal.style.display = "block";
}

function markRead() {
  play("tap");
  manhwas[selectedIndex].status = "Leído";
  localStorage.setItem("manhwas", JSON.stringify(manhwas));
  closeDetail();
  render();
}

/* ================================
   CAPÍTULOS
================================ */
function updateChapterInfo() {
  const m = manhwas[selectedIndex];
  chapterInfo.textContent = `${m.current} / ${m.total} capítulos`;
}

function changeChapter(value) {
  play("tap");
  const m = manhwas[selectedIndex];

  m.current += value;
  if (m.current < 0) m.current = 0;
  if (m.current > m.total) m.current = m.total;

  if (m.current === m.total && m.total > 0) {
    m.status = "Leído";
  }

  localStorage.setItem("manhwas", JSON.stringify(manhwas));
  updateChapterInfo();
  render();
}

/* ================================
   FAVORITOS
================================ */
function toggleFav(i) {
  play("fav");
  manhwas[i].favorite = !manhwas[i].favorite;
  localStorage.setItem("manhwas", JSON.stringify(manhwas));
  render();
}

/* ================================
   GÉNEROS
================================ */
function toggleGenre(el) {
  const genre = el.textContent;
  el.classList.toggle("active");

  if (selectedGenres.includes(genre)) {
    selectedGenres = selectedGenres.filter(g => g !== genre);
  } else {
    selectedGenres.push(genre);
  }
}

/* ================================
   STATS
================================ */
function renderStats() {
  const read = manhwas.filter(m => m.status === "Leído").length;
  const total = manhwas.length;

  stats.innerHTML = `
    <div class="stat">📘 Leídos<br>${read}</div>
    <div class="stat">📚 Total<br>${total}</div>
  `;
}

/* ================================
   RENDER
================================ */
function render() {
  library.innerHTML = "";

  manhwas.forEach((m, i) => {
    const percent = m.total > 0 ? (m.current / m.total) * 100 : 0;

    library.innerHTML += `
      <div class="book" onclick="openDetail(${i})">
        <img src="${m.img}">
        <div class="fav ${m.favorite ? "active" : ""}"
             onclick="event.stopPropagation(); toggleFav(${i})">
          ${m.favorite ? "❤️" : "🖤"}
        </div>
        <div class="progress" style="width:${percent}%"></div>
      </div>
    `;
  });

  renderStats();
}

/* ================================
   BUSCAR / FILTRAR
================================ */
search.addEventListener("input", () => filter());
filter.addEventListener("change", () => filter());

function filter() {
  const q = search.value.toLowerCase();
  const f = filter.value;

  document.querySelectorAll(".book").forEach((book, i) => {
    const m = manhwas[i];
    const matchText = m.name.toLowerCase().includes(q);
    const matchFilter = !f || m.status === f;

    book.style.display = matchText && matchFilter ? "block" : "none";
  });
}

/* ================================
   RESET FORM
================================ */
function resetForm() {
  img.value = "";
  name.value = "";
  author.value = "";
  artist.value = "";
  rating.value = "";
  current.value = "";
  total.value = "";
  status.value = "No leído";
  selectedGenres = [];

  document.querySelectorAll(".chips span").forEach(span => {
    span.classList.remove("active");
  });

  document.getElementById("formTitle").textContent = "Agregar Manhwa";
  document.getElementById("editBtn").style.display = "none";
}

/* ================================
   SAKURA RAIN (EXTRA)
================================ */
function sakuraRain() {
  const petal = document.createElement("div");
  petal.className = "sakura";
  petal.textContent = "🌸";
  petal.style.left = Math.random() * 100 + "vw";
  petal.style.animationDuration = 5 + Math.random() * 5 + "s";
  document.body.appendChild(petal);
  setTimeout(() => petal.remove(), 10000);
}

setInterval(sakuraRain, 1500);

/* ================================
   INIT
================================ */
render();
