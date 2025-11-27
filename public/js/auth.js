// auth.js - manejo de login, logout y control de sesión

// Comprobar usuario logueado y actualizar navbar
async function checkMe() {
  try {
    const r = await fetch('/api/me');
    const j = await r.json();
    const link = document.getElementById('login-link');
    if (link) {
      if (j.user) {
        link.textContent = `Salir (${j.user.name})`;
        link.onclick = async (e) => {
          e.preventDefault();
          await fetch('/api/logout', { method: 'POST' });
          location.href = '/';
        };
      } else {
        link.textContent = 'Iniciar';
        link.href = '/login.html';
      }
    }
  } catch (e) {
    console.error(e);
  }
}

// Login form
const form = document.getElementById('login-form');
if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const j = await res.json();
    const err = document.getElementById('login-error');
    if (res.ok) {
      location.href = '/';
    } else {
      err.textContent = j.error || 'Error en login';
    }
  });
}

// Bloqueo leve de F12 y clic derecho (solo disuasorio)
window.addEventListener('keydown', (e) => {
  if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && e.key === 'I')) {
    e.preventDefault();
    alert('No permitido');
  }
});

window.addEventListener('contextmenu', (e) => e.preventDefault());

checkMe();
