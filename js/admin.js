let ADMIN_PRODUCTS = [];
let adminUid = null;
const $ = (id) => document.getElementById(id);
const safe = (value) => String(value ?? "").replace(/[&<>"']/g, c => ({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[c]));

function showMessage(id, message, isError = false) {
  const el = $(id); el.textContent = message;
  el.classList.toggle("error", isError);
}

function showDashboard(user) {
  adminUid = user.uid;
  $("loginPanel").classList.add("hidden");
  $("dashboard").classList.remove("hidden");
  $("logoutBtn").classList.remove("hidden");
  loadAdminData();
}

auth.onAuthStateChanged(user => {
  if (user) showDashboard(user);
  else {
    adminUid = null;
    $("dashboard").classList.add("hidden");
    $("loginPanel").classList.remove("hidden");
    $("logoutBtn").classList.add("hidden");
  }
});

$("loginForm").addEventListener("submit", async event => {
  event.preventDefault();
  showMessage("loginError", "");
  try {
    await auth.signInWithEmailAndPassword($("email").value.trim(), $("password").value);
  } catch (error) {
    showMessage("loginError", error.message || "No se pudo iniciar sesión.", true);
  }
});

$("logoutBtn").addEventListener("click", () => auth.signOut());

function loadAdminData() {
  productsRef.on("value", snap => {
    const data = snap.val() || {};
    ADMIN_PRODUCTS = Object.entries(data).map(([id,p]) => normalizeProduct(p,id));
    renderInventory();
    $("totalProducts").textContent = ADMIN_PRODUCTS.length;
    $("visibleProducts").textContent = ADMIN_PRODUCTS.filter(p => p.visible).length;
    $("outProducts").textContent = ADMIN_PRODUCTS.filter(p => p.stock <= 0).length;
  }, err => showMessage("formMessage", err.message, true));

  storeRef.once("value").then(snap => {
    const cfg = snap.val() || {};
    $("cfgName").value = cfg.nombre || "LA PERCHA";
    $("cfgDescription").value = cfg.descripcion || "";
    $("cfgWhatsapp").value = cfg.whatsapp || "";
    $("cfgInstagram").value = cfg.instagram || "";
  });
}

function renderInventory() {
  const q = $("adminSearch").value.trim().toLocaleLowerCase("es");
  const rows = ADMIN_PRODUCTS.filter(p => `${p.nombre} ${p.categoria}`.toLocaleLowerCase("es").includes(q));
  if (!rows.length) {
    $("productRows").innerHTML = '<tr><td colspan="6">No hay productos registrados.</td></tr>';
    return;
  }
  $("productRows").innerHTML = rows.map(p => `<tr>
    <td><strong>${safe(p.nombre)}</strong><small>${safe(p.descripcion)}</small></td>
    <td>${safe(p.categoria)}</td><td>${formatCOP(p.precio)}</td><td>${p.stock}</td>
    <td>${p.visible ? "Visible" : "Oculto"}</td>
    <td><button class="table-btn" data-edit="${safe(p.id)}">Editar</button>
    <button class="table-btn danger" data-delete="${safe(p.id)}">Eliminar</button></td>
  </tr>`).join("");
  document.querySelectorAll("[data-edit]").forEach(b => b.onclick = () => editProduct(b.dataset.edit));
  document.querySelectorAll("[data-delete]").forEach(b => b.onclick = () => removeProduct(b.dataset.delete));
}

function clearProductForm() {
  $("productForm").reset();
  $("productId").value = "";
  $("productVisible").checked = true;
  $("formTitle").textContent = "Agregar producto";
}

function editProduct(id) {
  const p = ADMIN_PRODUCTS.find(x => x.id === id);
  if (!p) return;
  $("productId").value = p.id;
  $("productName").value = p.nombre;
  $("productCategory").value = p.categoria;
  $("productPrice").value = p.precio;
  $("productStock").value = p.stock;
  $("productDescription").value = p.descripcion;
  $("productImage").value = p.imagen;
  $("productVisible").checked = p.visible;
  $("formTitle").textContent = "Editar producto";
  window.scrollTo({top:0,behavior:"smooth"});
}

$("productForm").addEventListener("submit", async event => {
  event.preventDefault();
  if (!auth.currentUser) return showMessage("formMessage","Inicia sesión nuevamente.",true);
  const id = $("productId").value;
  const product = {
    nombre: $("productName").value.trim(),
    categoria: $("productCategory").value,
    precio: Number($("productPrice").value),
    stock: Number($("productStock").value),
    descripcion: $("productDescription").value.trim(),
    imagen: $("productImage").value.trim(),
    visible: $("productVisible").checked,
    actualizado: Date.now()
  };
  if (!product.nombre || !product.imagen || !Number.isFinite(product.precio) || !Number.isFinite(product.stock)) {
    return showMessage("formMessage","Completa los campos obligatorios.",true);
  }
  try {
    if (id) await productsRef.child(id).update(product);
    else {
      product.creado = Date.now();
      await productsRef.push(product);
    }
    showMessage("formMessage","Producto guardado correctamente.");
    clearProductForm();
  } catch (error) {
    showMessage("formMessage",error.message,true);
  }
});

async function removeProduct(id) {
  const p = ADMIN_PRODUCTS.find(x => x.id === id);
  if (!p || !confirm(`¿Eliminar "${p.nombre}"?`)) return;
  try {
    await productsRef.child(id).remove();
    showMessage("formMessage","Producto eliminado.");
  } catch (error) {
    showMessage("formMessage",error.message,true);
  }
}

$("newProductBtn").addEventListener("click", () => {
  clearProductForm();
  window.scrollTo({top:0,behavior:"smooth"});
});
$("cancelEditBtn").addEventListener("click", clearProductForm);
$("adminSearch").addEventListener("input", renderInventory);

$("storeForm").addEventListener("submit", async event => {
  event.preventDefault();
  const config = {
    nombre: $("cfgName").value.trim(),
    descripcion: $("cfgDescription").value.trim(),
    whatsapp: $("cfgWhatsapp").value.replace(/\D/g,""),
    instagram: $("cfgInstagram").value.trim(),
    actualizado: Date.now()
  };
  try {
    await storeRef.update(config);
    showMessage("storeMessage","Configuración guardada.");
  } catch (error) {
    showMessage("storeMessage",error.message,true);
  }
});
