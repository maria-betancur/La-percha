/* Configuración pública de Firebase para LA PERCHA.
   Reemplaza los valores por los de Firebase Console > Configuración del proyecto > Tus apps.
   Esta configuración web no sustituye las reglas de seguridad. */
const firebaseConfig = {
  apiKey: "REEMPLAZAR_API_KEY",
  authDomain: "REEMPLAZAR_PROJECT_ID.firebaseapp.com",
  databaseURL: "https://REEMPLAZAR_DATABASE_NAME-default-rtdb.firebaseio.com",
  projectId: "REEMPLAZAR_PROJECT_ID",
  storageBucket: "REEMPLAZAR_PROJECT_ID.appspot.com",
  messagingSenderId: "REEMPLAZAR_SENDER_ID",
  appId: "REEMPLAZAR_APP_ID"
};

if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.database();

const ROOT = "la_percha";
const productsRef = db.ref(`${ROOT}/productos`);
const storeRef = db.ref(`${ROOT}/tiendaConfig`);
const categoriesRef = db.ref(`${ROOT}/categorias`);

/* Normaliza los registros para que el catálogo y el administrador
   trabajen siempre con la misma estructura. */
function normalizeProduct(product, id = "") {
  const p = product || {};
  return {
    id: String(p.id || id),
    nombre: String(p.nombre || p.name || ""),
    descripcion: String(p.descripcion || p.description || ""),
    categoria: String(p.categoria || p.category || "dama").toLowerCase(),
    precio: Math.max(0, Number(p.precio ?? p.price ?? 0)),
    stock: Math.max(0, Number(p.stock || 0)),
    imagen: String(p.imagen || p.image_url || p.image || ""),
    visible: p.visible !== false,
    destacado: p.destacado === true || p.featured === true,
    creado: Number(p.creado || p.createdAt || Date.now()),
    actualizado: Number(p.actualizado || p.updatedAt || Date.now())
  };
}

function formatCOP(value) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency", currency: "COP", maximumFractionDigits: 0
  }).format(Number(value) || 0);
}
