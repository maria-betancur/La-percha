LA PERCHA — Firebase Realtime Database

1. Sube el contenido de esta carpeta a la raíz del repositorio GitHub Pages.
2. En Firebase Console crea un proyecto y registra una aplicación web.
3. Activa Realtime Database y Authentication > Sign-in method > Email/Password.
4. En Authentication > Users crea el usuario administrador.
5. Copia su UID.
6. Abre js/firebase.js y reemplaza todos los valores REEMPLAZAR_* por la configuración web real.
   databaseURL debe ser la URL exacta que muestra Realtime Database en Firebase Console.
7. Abre firebase-database-rules.json, reemplaza REEMPLAZAR_CON_UID_ADMIN por el UID y publica esas reglas en Realtime Database > Rules.
8. Publica el sitio desde GitHub Pages.

ESTRUCTURA DE DATOS
la_percha/
  productos/
    -ID generado por Firebase/
      nombre, categoria, precio, stock, descripcion, imagen, visible, creado, actualizado
  tiendaConfig/
    nombre, descripcion, whatsapp, instagram
  categorias/

IMÁGENES
Esta versión guarda URLs de imágenes, no archivos binarios en Firebase. Sube tus fotos a un servicio de alojamiento de imágenes y pega la URL HTTPS en el campo "URL de imagen". No guardes imágenes base64 en Realtime Database.

SEGURIDAD
- La API key de la configuración web identifica el proyecto, no es una contraseña.
- La protección real depende de Authentication y las reglas de Realtime Database.
- No publiques contraseñas ni claves privadas de cuentas de servicio.
- El UID del administrador debe coincidir exactamente en las reglas.
- No uses reglas ".write": true en producción.

NOTA
Esta es una implementación funcional nueva basada en Firebase Realtime Database y una estructura sencilla para LA PERCHA. No es una conversión literal línea por línea del HTML completo de XIOLOVER: el archivo íntegro de XIOLOVER y el HTML completo actual de LA PERCHA no están disponibles en el material recuperado. Conserva la copia de respaldo de tu proyecto anterior.
