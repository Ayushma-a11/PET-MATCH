const BASE = 'https://petmatch-mu.vercel.app/api';

function getToken() { return localStorage.getItem('pm_token'); }
function setToken(t) { localStorage.setItem('pm_token', t); }
function clearToken() { localStorage.removeItem('pm_token'); localStorage.removeItem('pm_user'); }
function getUser() { try { return JSON.parse(localStorage.getItem('pm_user')); } catch { return null; } }
function setUser(u) { localStorage.setItem('pm_user', JSON.stringify(u)); }

function requireAuth() {
  if (!getToken()) { window.location.href = 'login.html'; return false; }
  return true;
}

function redirectIfAuth() {
  if (getToken()) { window.location.href = 'index.html'; }
}

function authHeaders() {
  return { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getToken()}` };
}

async function apiGet(path) {
  const res = await fetch(BASE + path, { headers: authHeaders() });
  return res.json();
}

async function apiPost(path, body) {
  const res = await fetch(BASE + path, {
    method: 'POST', headers: authHeaders(), body: JSON.stringify(body)
  });
  return res.json();
}

async function apiPut(path, body) {
  const res = await fetch(BASE + path, {
    method: 'PUT', headers: authHeaders(), body: JSON.stringify(body)
  });
  return res.json();
}

async function apiDelete(path) {
  const res = await fetch(BASE + path, { method: 'DELETE', headers: authHeaders() });
  return res.json();
}

function renderNav(activePage) {
  return `
  <nav>
    <div class="nav-top">
      <div style="display:flex;align-items:center;gap:12px;">
        <a href="profile.html" class="pet-avatar-link">
          <img
            id="navbarPetAvatar"
            src="https://cdn-icons-png.flaticon.com/512/616/616408.png"
            alt="Pet Avatar">
        </a>

        <a class="nav-brand" href="index.html">
          <span>🐾</span> PetMatch
        </a>
      </div>

      <div class="menu-toggle" id="menuToggle">
        ☰
      </div>
    </div>

    <ul class="nav-links" id="navLinks">
      <li><a href="index.html" class="${activePage==='home'?'active':''}">Home</a></li>
      <li><a href="discover.html" class="${activePage==='discover'?'active':''}">Discover</a></li>
      <li><a href="matches.html" class="${activePage==='matches'?'active':''}">Matches</a></li>
      <li><a href="messages.html" class="${activePage==='messages'?'active':''}">Messages</a></li>
      <li><a href="profile.html" class="${activePage==='profile'?'active':''}">Pet Profile</a></li>
      <li><a href="about.html" class="${activePage==='about'?'active':''}">About</a></li>
      <li><a href="#" class="btn-logout" id="logoutBtn">Logout</a></li>
    </ul>
  </nav>`;
}

function renderFooter() {
  return `
  <footer>
    <div class="footer-inner">
      <div class="footer-grid">
        <div>
          <div class="footer-brand">🐾 PetMatch</div>
          <p class="footer-desc">Connecting pet lovers with their perfect furry companions through smart matching based on breed, personality, and lifestyle.</p>
        </div>
        <div class="footer-col">
          <h4>Navigate</h4>
          <a href="index.html">Home</a>
          <a href="discover.html">Discover</a>
          <a href="matches.html">Matches</a>
          <a href="messages.html">Messages</a>
        </div>
        <div class="footer-col">
          <h4>Account</h4>
          <a href="profile.html">Pet Profile</a>
          <a href="about.html">About Us</a>
        </div>
        <div class="footer-col">
          <h4>Support</h4>
          <p>📧 hello@petmatch.app</p>
          <p>📍 New Delhi, India</p>
          <p>🕐 Mon–Fri, 9–6 IST</p>
        </div>
      </div>
      <div class="footer-bottom">© 2026 PetMatch. Made with ❤️ for pets & their humans.</div>
    </div>
  </footer>`;
}

function attachLogout() {
  const btn = document.getElementById('logoutBtn');
  if (!btn) return;
  btn.addEventListener('click', async (e) => {
    e.preventDefault();
    try { await apiPost('/auth/logout', {}); } catch {}
    clearToken();
    window.location.href = 'login.html';
  });
}
async function loadNavbarPetAvatar() {
  try {
    const data = await apiGet('/pet');

    const pets = data.data || data.pets || [];

    const user = getUser();

    const myPets = pets.filter(
      p => p.ownerId?.email === user?.email
    );

    if (!myPets.length) return;

    const pet =
      myPets.find(p => p.image && p.image.trim() !== '') ||
      myPets[0];

    const avatar = document.getElementById('navbarPetAvatar');

    if (!avatar) return;

    if (pet.image) {
      avatar.src = pet.image;
    } else {
      avatar.src =
        pet.category === 'Cat'
          ? 'https://cdn-icons-png.flaticon.com/512/1818/1818400.png'
          : 'https://cdn-icons-png.flaticon.com/512/616/616408.png';
    }

  } catch (err) {
    console.error(err);
  }
}