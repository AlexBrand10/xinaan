# Entrega Xinaan · corrección de menú móvil

## Objetivo

Corregir exclusivamente el menú móvil en Android y iPhone. El menú ahora vive fuera del `header` y ocupa el viewport disponible debajo del encabezado.

No modificar hero, textos, estilos generales, modo claro/oscuro, WhatsApp, formulario, aviso de privacidad, SEO, imágenes ni configuración de seguridad.

## Reemplazo recomendado

1. Descarga o respalda la versión actual del repositorio antes de hacer cambios.
2. Descomprime este ZIP.
3. Copia **todo el contenido interior** de esta carpeta a la raíz del proyecto Xinaan.
4. Acepta reemplazar los archivos que ya existan.
5. Confirma que la estructura final conserve exactamente:

   - `index.html`
   - `styles.css`
   - `script.js`
   - `robots.txt`
   - `sitemap.xml`
   - `vercel.json`
   - `assets/images/xinaan-logo.png`
   - `assets/images/xinaan-profile.png`

6. No copies la carpeta contenedora como una subcarpeta del proyecto. Los archivos deben quedar en la raíz, junto al `index.html`.
7. Haz commit y push con un mensaje equivalente a: `fix: corregir menu movil Android y iPhone`.
8. Espera a que Vercel termine el despliegue y marque estado exitoso.
9. Ejecuta el archivo `CHECKLIST_POST_DEPLOY.md` en un Android y un iPhone reales.

## Cambio técnico aplicado

- `index.html`: el bloque `<nav id="mobileMenu">` se movió inmediatamente después de `</header>`.
- `styles.css`: el menú usa una capa fija desde el final del encabezado hasta el borde inferior, con respaldo `100vh`, altura dinámica `100dvh`, scroll interno, control de overscroll y espacio seguro inferior para iPhone.
- `script.js`: se conserva completo y sin cambios funcionales.

## Criterio de reversión

Si el deploy altera cualquier parte distinta del menú móvil, revierte al respaldo previo y revisa que se hayan reemplazado los archivos de esta entrega sin mezclarlos con una versión anterior.
