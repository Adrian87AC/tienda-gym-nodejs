// cart.js - manejo del carrito usando localStorage
const CART_KEY = 'tg_cart_v1';

// Obtener carrito
function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
  } catch (e) {
    return [];
  }
}

// Guardar carrito
function saveCart(c) {
  localStorage.setItem(CART_KEY, JSON.stringify(c));
}

// Añadir producto al carrito
function addToCart(id, price) {
  const cart = getCart();
  const item = cart.find(c => c.id === id);
  if (item) {
    item.qty = (item.qty || 1) + 1;
  } else {
    cart.push({ id, qty: 1, price });
  }
  saveCart(cart);
  updateCartCount();
  alert('Producto añadido al carrito');
}

// Eliminar producto del carrito
function removeFromCart(id) {
  let cart = getCart();
  cart = cart.filter(c => c.id !== id);
  saveCart(cart);
  renderCart();
  updateCartCount();
}

// Actualiza contador del carrito en la navbar
function updateCartCount() {
  const el = document.getElementById('cart-count');
  if (!el) return;
  const cart = getCart();
  const total = cart.reduce((s, i) => s + (i.qty || 1), 0);
  el.textContent = total;
}

// Renderiza carrito en cart.html
async function renderCart() {
  const container = document.getElementById('cart-list');
  if (!container) return;

  const products = await (await fetch('/api/products')).json();
  const cart = getCart();

  if (cart.length === 0) {
    container.innerHTML = '<p>Carrito vacío</p>';
    return;
  }

  let html = '<ul class="list-group">';
  let total = 0;

  for (const it of cart) {
    const p = products.find(x => x.id === it.id);
    const name = p ? p.name : it.id;
    const price = it.price;
    const subtotal = (it.qty || 1) * price;
    total += subtotal;

    html += `<li class="list-group-item d-flex justify-content-between align-items-center">
      <div>
        <strong>${name}</strong><br>
        €${price} x ${it.qty}
      </div>
      <div>
        <button class="btn btn-sm btn-danger" onclick="removeFromCart('${it.id}')">Eliminar</button>
      </div>
    </li>`;
  }

  html += `</ul><div class="mt-3"><strong>Total: €${total}</strong></div>`;
  container.innerHTML = html;
}

// Checkout: envía items al servidor para validación
document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('checkout-btn');
  if (btn) {
    btn.addEventListener('click', async () => {
      const items = getCart();
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items })
      });
      const data = await res.json();
      const out = document.getElementById('checkout-result');
      if (res.ok) {
        out.innerHTML = `<div class="alert alert-success">Compra simulada correcta. Total server: €${data.total}</div>`;
        localStorage.removeItem(CART_KEY);
        updateCartCount();
        renderCart();
      } else {
        out.innerHTML = `<div class="alert alert-danger">Error: ${data.error}</div>`;
      }
    });
  }

  renderCart();
  updateCartCount();
});
