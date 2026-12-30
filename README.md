# ChemMOL

PWA sobre el concepto de mol. Autor: Dr. Pedro González Beermann, Universidad Autónoma de Chiriquí, 2026.

## Probarla en la computadora
Abre `index.html` con doble clic. Así funciona todo menos la instalación y el uso sin conexión, que requieren un servidor.

## Publicarla para instalarla en celulares
Una PWA solo se instala desde una dirección **https**.

- **Dokploy:** sube esta carpeta a un repositorio de GitHub, crea una aplicación con tipo de compilación *Dockerfile*, puerto 80, y asigna un dominio con HTTPS.
- **Hosting común:** copia la carpeta al servidor. No necesita PHP ni base de datos. En un hosting sin Docker no habrá voz neuronal: se usará la voz en español del dispositivo.

En Android (Chrome) aparece el botón «Instalar» en el inicio. En iPhone (Safari): Compartir, Agregar a inicio.

## Explicación hablada
Al responder, la aplicación explica el resultado con voz. El contenedor incluye un servicio (`servidor/voz.py`) con la voz neuronal Piper `es_MX-claude-high` (licencia Apache 2.0). No usa claves ni servicios de pago. nginx lo publica en `/voz`, guarda los audios en caché y limita las peticiones.

Sin conexión, o si el servicio falla, se usa la voz en español del dispositivo.

- `VOZ_RITMO` (variable de entorno): 1.05 por defecto; un número mayor habla más despacio.
- `js/voz.js` convierte números, unidades y fórmulas en texto hablado.
- La narración de cada paso está en el campo `v` de `js/problemas.js`.

## Actualizarla
Después de cambiar cualquier archivo, sube el número de `VERSION` en `sw.js`. Sin ese cambio, los teléfonos que ya la tienen seguirán usando la versión anterior.

## Dónde está cada cosa
| Archivo | Contenido |
|---|---|
| `js/quimica.js` | Constantes, masas atómicas y lista de sustancias |
| `js/problemas.js` | Generador de problemas, soluciones y diagnóstico de errores |
| `js/tutorial.js` | Las siete lecciones |
| `js/retos.js` | Los retos de pensamiento crítico |
| `js/dibujos.js`, `js/sonido.js` | Ilustraciones, animaciones y efectos de sonido |
| `js/voz.js`, `servidor/` | Lectura en voz alta y servicio de voz |
| `js/app.js`, `css/app.css` | Pantallas y diseño |
