// app.js - carga productos y renderiza dashboard / categoría
async function fetchProducts() {
  try {
    const res = await fetch('/api/products');
    return await res.json();
  } catch (err) {
    console.error('Error cargando productos', err);
    return [];
  }
}

// Renderiza una tarjeta de producto
function createCard(p) {
  return `<div class="col-12 col-md-4">
    <div class="card card-product">
      <img src="${p.img}" class="card-img-top" alt="${p.name}">
      <div class="card-body">
        <h5 class="card-title">${p.name}</h5>
        <p class="card-text">€${p.price}</p>
        <button class="btn btn-primary" onclick="addToCart('${p.id}', ${p.price})">Añadir</button>
        <a class="btn btn-link" href="/category.html?cat=${encodeURIComponent(p.category)}">Ver categoría</a>
      </div>
    </div>
  </div>`;
}

// Actualiza contador del carrito en la navbar
function updateCartCount() {
  const el = document.getElementById('cart-count');
  if (!el) return;
  const cart = getCart(); // función de cart.js
  const total = cart.reduce((s, i) => s + (i.qty || 1), 0);
  el.textContent = total;
}

// Renderiza productos en dashboard y categoría
(async () => {
  const products = await fetchProducts();

  // Página principal - productos destacados
  const featuredEl = document.getElementById('featured');
  if (featuredEl) {
    const featured = products.filter(p => p.featured);
    featuredEl.innerHTML = featured.map(createCard).join('');
  }

  // Página principal - todos los productos
  const allEl = document.getElementById('all-products');
  if (allEl) {
    allEl.innerHTML = products.map(createCard).join('');
  }

  // Página de categoría
  const catTitle = document.getElementById('category-title');
  const catProducts = document.getElementById('category-products');
  if (catTitle && catProducts) {
    const params = new URLSearchParams(location.search);
    const cat = params.get('cat') || '';
    catTitle.textContent = `Categoría: ${cat}`;
    const filtered = products.filter(p => p.category === cat);
    catProducts.innerHTML = filtered.map(createCard).join('');
  }

  // Actualiza contador del carrito
  updateCartCount();
})();
