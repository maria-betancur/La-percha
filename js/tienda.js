let PRODUCTS = [];
let cart = [];
let activeCategory = "all";
let storeConfig = {};

const $ = (id) => document.getElementById(id);
const safe = (value) => String(value ?? "").replace(/[&<>"']/g, c => ({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[c]));

function renderShop() {
  const query = ($("searchInput").value || "").trim().toLocaleLowerCase("es");
  const list = PRODUCTS.filter(p => p.visible && (activeCategory === "all" || p.categoria === activeCategory))
    .filter(p => !query || `${p.nombre} ${p.descripcion} ${p.categoria}`.toLocaleLowerCase("es").includes(query));

  if (!list.length) {
    $("shopGrid").innerHTML = '<p class="status">No hay productos para mostrar.</p>';
    return;
  }

  $("shopGrid").innerHTML = list.map(p => `
    <article class="product-card">
      <div class="product-photo">
        <img src="${safe(p.imagen)}" alt="${safe(p.nombre)}" loading="lazy"
             onerror="this.style.display='none';this.parentElement.classList.add('no-image')">
        ${p.stock <= 0 ? '<span class="sold-out">AGOTADO</span>' : ''}
      </div>
      <div class="product-info">
        <p class="product-category">${safe(p.categoria)}</p>
        <h2>${safe(p.nombre)}</h2>
        <p class="product-price">${formatCOP(p.precio)}</p>
        <button class="add-btn" data-add="${safe(p.id)}" ${p.stock <= 0 ? "disabled" : ""}>
          ${p.stock <= 0 ? "Agotado" : "Agregar a la bolsa"}
        </button>
      </div>
    </article>`).join("");

  document.querySelectorAll("[data-add]").forEach(btn =>
    btn.addEventListener("click", () => addToCart(btn.dataset.add)));
}

function addToCart(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p || p.stock <= 0) return;
  const current = cart.find(x => x.id === id);
  if (current) {
    if (current.qty >= p.stock) return alert("No hay más unidades disponibles.");
    current.qty++;
  } else cart.push({ id, nombre: p.nombre, precio: p.precio, qty: 1 });
  renderCart();
}

function renderCart() {
  $("cartCount").textContent = cart.reduce((n, p) => n + p.qty, 0);
  if (!cart.length) {
    $("cartBody").innerHTML = '<p class="status">Tu bolsa está vacía.</p>';
    $("cartFooter").innerHTML = "";
    return;
  }
  $("cartBody").innerHTML = cart.map(p => `
    <div class="cart-row">
      <div><strong>${safe(p.nombre)}</strong><small>${formatCOP(p.precio)}</small></div>
      <div class="qty">
        <button data-minus="${p.id}" aria-label="Restar">−</button>
        <span>${p.qty}</span>
        <button data-plus="${p.id}" aria-label="Sumar">+</button>
      </div>
      <button class="remove" data-remove="${p.id}">Quitar</button>
    </div>`).join("");
  const total = cart.reduce((n,p) => n + p.precio*p.qty, 0);
  $("cartFooter").innerHTML = `<p>Total: <strong>${formatCOP(total)}</strong></p>
    <button id="checkoutBtn" class="checkout-btn">Continuar por WhatsApp</button>`;
  document.querySelectorAll("[data-minus]").forEach(b => b.onclick = () => changeQty(b.dataset.minus,-1));
  document.querySelectorAll("[data-plus]").forEach(b => b.onclick = () => changeQty(b.dataset.plus,1));
  document.querySelectorAll("[data-remove]").forEach(b => b.onclick = () => {
    cart = cart.filter(p => p.id !== b.dataset.remove); renderCart();
  });
  $("checkoutBtn").onclick = checkoutWhatsApp;
}

function changeQty(id, delta) {
  const item = cart.find(p => p.id === id);
  const product = PRODUCTS.find(p => p.id === id);
  if (!item || !product) return;
  item.qty = Math.max(1, Math.min(product.stock, item.qty + delta));
  renderCart();
}

function checkoutWhatsApp() {
  const phone = String(storeConfig.whatsapp || "").replace(/\D/g, "");
  if (!/^\d{10,15}$/.test(phone)) {
    alert("El administrador debe configurar el WhatsApp de la tienda.");
    return;
  }
  const lines = ["*PEDIDO — LA PERCHA*", ""];
  let total = 0;
  cart.forEach((p,i) => {
    lines.push(`${i+1}. ${p.nombre} — ${p.qty} x ${formatCOP(p.precio)}`);
    total += p.qty*p.precio;
  });
  lines.push("", `*TOTAL: ${formatCOP(total)}*`, "Envío por confirmar.");
  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank");
}

function openCart() {
  $("cartPanel").classList.add("open");
  $("cartShade").classList.add("open");
}
function closeCart() {
  $("cartPanel").classList.remove("open");
  $("cartShade").classList.remove("open");
}

function loadStoreConfig() {
  storeRef.on("value", snap => {
    storeConfig = snap.val() || {};
    const name = storeConfig.nombre || "LA PERCHA";
    $("storeName").textContent = name;
    $("footerName").textContent = name;
    $("storeDescription").textContent = storeConfig.descripcion || "Encuentra tu próximo favorito.";
    $("footerDescription").textContent = storeConfig.descripcion || "Moda para todos.";
    $("footerSocial").textContent = storeConfig.instagram ? `Instagram: ${storeConfig.instagram}` : "";
  }, err => console.error("Error leyendo configuración:", err));
}

productsRef.on("value", snap => {
  const data = snap.val() || {};
  PRODUCTS = Object.entries(data).map(([id,p]) => normalizeProduct(p,id));
  renderShop();
}, err => {
  console.error(err);
  $("shopGrid").innerHTML = '<p class="status">No fue posible cargar el catálogo. Revisa Firebase.</p>';
});

loadStoreConfig();
renderCart();

$("searchInput").addEventListener("input", renderShop);
document.querySelectorAll(".filter").forEach(btn => btn.addEventListener("click", () => {
  activeCategory = btn.dataset.category;
  document.querySelectorAll(".filter").forEach(x => x.classList.toggle("active", x === btn));
  renderShop();
}));
$("cartOpen").addEventListener("click", openCart);
$("cartClose").addEventListener("click", closeCart);
$("cartShade").addEventListener("click", closeCart);
