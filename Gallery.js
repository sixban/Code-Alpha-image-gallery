const sampleImages = [
  {
    id: 'n1',
    title: 'Misty Mountains',
    category: 'nature',
    src: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1200&q=80',
  },
  {
    id: 't1',
    title: 'Circuit Bloom',
    category: 'technology',
    src: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80',
  },
  {
    id: 'a1',
    title: 'Curious Fox',
    category: 'animals',
    src: 'https://images.unsplash.com/photo-1474511320723-9a56873867b5?w=1200&q=80',
  },
  {
    id: 'n2',
    title: 'Golden Coast',
    category: 'nature',
    src: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&q=80',
  },
];

/* ---------- State ---------- */
let images = [...sampleImages]; // session memory only; uploads lost on refresh
let activeFilter = 'all';
let activeSearch = '';
let currentLightboxIndex = 0;
let visibleImages = []; // currently rendered subset

/* ---------- Elements ---------- */
const galleryEl = document.getElementById('gallery');
const emptyEl = document.getElementById('emptyState');
const filtersEl = document.getElementById('filters');
const searchInput = document.getElementById('searchInput');
const uploadInput = document.getElementById('uploadInput');
const themeToggle = document.getElementById('themeToggle');
const backToTop = document.getElementById('backToTop');

const lightbox = document.getElementById('lightbox');
const lbImage = document.getElementById('lbImage');
const lbTitle = document.getElementById('lbTitle');
const lbCategory = document.getElementById('lbCategory');
const lbCounter = document.getElementById('lbCounter');
const lbDownload = document.getElementById('lbDownload');
const lbClose = document.getElementById('lbClose');
const lbPrev = document.getElementById('lbPrev');
const lbNext = document.getElementById('lbNext');

/* ---------- Render ---------- */
function getFilteredImages() {
  return images.filter((img) => {
    const matchFilter = activeFilter === 'all' || img.category === activeFilter;
    const matchSearch =
      !activeSearch || img.title.toLowerCase().includes(activeSearch.toLowerCase());
    return matchFilter && matchSearch;
  });
}

function renderGallery() {
  visibleImages = getFilteredImages();
  galleryEl.innerHTML = '';

  if (visibleImages.length === 0) {
    emptyEl.classList.remove('hidden');
    return;
  }
  emptyEl.classList.add('hidden');

  visibleImages.forEach((img, idx) => {
    const card = document.createElement('article');
    card.className = 'card';
    card.style.animationDelay = `${Math.min(idx * 50, 400)}ms`;
    card.innerHTML = `
      ${img.category === 'user' ? '<span class="card-badge">Yours</span>' : ''}
      <img src="${img.src}" alt="${escapeHtml(img.title)}" loading="lazy" />
      <div class="card-overlay">
        <div class="card-caption">
          <h3>${escapeHtml(img.title)}</h3>
          <span>${img.category === 'user' ? 'User Upload' : img.category}</span>
        </div>
      </div>
    `;
    card.addEventListener('click', () => openLightbox(idx));
    galleryEl.appendChild(card);
  });
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
  );
}

/* ---------- Filters ---------- */
filtersEl.addEventListener('click', (e) => {
  const btn = e.target.closest('.filter-btn');
  if (!btn) return;
  filtersEl.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
  btn.classList.add('active');
  activeFilter = btn.dataset.filter;
  renderGallery();
});

/* ---------- Search ---------- */
searchInput.addEventListener('input', (e) => {
  activeSearch = e.target.value.trim();
  renderGallery();
});

/* ---------- Upload ---------- */
uploadInput.addEventListener('change', (e) => {
  const files = Array.from(e.target.files || []);
  if (!files.length) return;

  files.forEach((file) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      images.unshift({
        id: `u-${Date.now()}-${Math.random()}`,
        title: file.name.replace(/\.[^.]+$/, ''),
        category: 'user',
        src: ev.target.result,
      });
      renderGallery();
    };
    reader.readAsDataURL(file);
  });
  uploadInput.value = '';
});

/* ---------- Lightbox ---------- */
function openLightbox(idx) {
  currentLightboxIndex = idx;
  updateLightbox();
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function updateLightbox() {
  const img = visibleImages[currentLightboxIndex];
  if (!img) return;
  lbImage.src = img.src;
  lbImage.alt = img.title;
  lbTitle.textContent = img.title;
  lbCategory.textContent = img.category === 'user' ? 'User Upload' : capitalize(img.category);
  lbCounter.textContent = `${currentLightboxIndex + 1} / ${visibleImages.length}`;
  lbDownload.href = img.src;
  lbDownload.download = `${img.title || 'image'}.jpg`;
}

function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

function nextImage() {
  currentLightboxIndex = (currentLightboxIndex + 1) % visibleImages.length;
  updateLightbox();
}
function prevImage() {
  currentLightboxIndex = (currentLightboxIndex - 1 + visibleImages.length) % visibleImages.length;
  updateLightbox();
}

lbClose.addEventListener('click', closeLightbox);
lbNext.addEventListener('click', nextImage);
lbPrev.addEventListener('click', prevImage);
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener('keydown', (e) => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  else if (e.key === 'ArrowRight') nextImage();
  else if (e.key === 'ArrowLeft') prevImage();
});

/* ---------- Dark mode ---------- */
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
const savedTheme = localStorage.getItem('lumen-theme') || (prefersDark ? 'dark' : 'light');
document.documentElement.setAttribute('data-theme', savedTheme);

themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('lumen-theme', next);
});

/* ---------- Back to top ---------- */
window.addEventListener('scroll', () => {
  backToTop.classList.toggle('visible', window.scrollY > 500);
});
backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ---------- Init ---------- */
document.getElementById('year').textContent = new Date().getFullYear();
renderGallery();