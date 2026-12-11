# BetterBroker · Prototipo de marketing

Prototipo independiente para evaluar los flujos de marketing de **Realty Experts Polanco**. La interfaz utiliza React, TypeScript, Vite, Tailwind CSS, Lucide y React Router. Los gráficos de tendencia usan Recharts cuando está instalado y tienen una alternativa SVG interactiva para instalaciones sin acceso al paquete.

## Ejecutar

Requiere Node.js 20 a partir de 20.19, o Node.js 22.12 en adelante.

```bash
npm install
npm run dev
```

Abre la dirección que imprima Vite, normalmente `http://localhost:5173`.

```bash
npm run typecheck
npm run build
npm run preview
```

## Compartir con el equipo

Invita a los compañeros al repositorio de GitHub para que puedan clonarlo y seguir las instrucciones de ejecución local. Cada navegador guarda su propia sesión de demostración.

El repositorio incluye un flujo manual para publicar la demo como sitio estático. Si la visibilidad del sitio es adecuada para el equipo, selecciona **GitHub Actions** en **Settings → Pages → Source**, y luego ejecuta **Publicar demo en GitHub Pages** desde **Actions**. El enlace aparece al finalizar en **Settings → Pages**. Para un sitio restringido a los compañeros se requiere una organización con GitHub Enterprise Cloud. [Control de visibilidad de GitHub Pages](https://docs.github.com/en/enterprise-cloud@latest/pages/getting-started-with-github-pages/changing-the-visibility-of-your-github-pages-site)

## Recorridos de demostración

- **Publicidad desde una propiedad.** Abre Residencia Ámsterdam, entra en Marketing, consulta su landing y crea una campaña en pausa. La encontrarás en el historial de la propiedad.
- **Captación y asignación.** En Meta Ads → Formularios, abre un formulario de la página Polanco. Activa la captura, guarda un responsable y usa **Simular recepción de prospecto**. Consulta las respuestas y cambia el estado comercial en la bandeja general.
- **Análisis.** Desde el panel general, abre Rendimiento de Meta Ads, cambia el período y la comparación, y entra al detalle de campaña para consultar anuncios y la propiedad vinculada.
- **Landing y medición.** Abre el Studio desde una propiedad, elige una plantilla, publica la vista de demostración y crea una campaña que use su URL pública. Explora los eventos en Medición y conversiones.
- **Supervisión.** En Configuración de Meta Ads, guarda los activos, busca formularios, comprueba o restaura la suscripción de una página y revisa los leads recuperados.

Los datos iniciales y las métricas de 90 días son ficticios y deterministas. Los cambios se guardan en el almacenamiento local del navegador. Para restaurar los ejemplos, elimina la clave `betterbroker-prototype-v1` del almacenamiento local del sitio y recarga.

Studio, WhatsApp, Ads Manager, la conexión con Meta, la recepción de formularios y la ejecución de pruebas son simulaciones locales. La creación de formularios, ciertos objetivos y ubicaciones, Pixel, Conversions API, datasets y el envío de hitos del CRM se muestran como propuestas pendientes de validación. El prototipo funciona con datos y recursos locales, sin backend, autenticación, credenciales ni llamadas a servicios durante el uso.

Las fotografías locales en `public/properties/` se generaron para este prototipo con la herramienta integrada de generación de imágenes. El encargo fue una hoja de contacto de 4 × 3 con doce fotos de inmuebles ficticios de Ciudad de México, con luz natural, sin personas ni textos.

<details>
<summary>Prompt de las fotografías</summary>

```text
Use case: photorealistic-natural
Asset type: single landscape contact sheet for an original Mexican real-estate CRM prototype
Create a perfectly regular 4-column by 3-row contact sheet of 12 independent full-bleed architectural listing photographs, each tile an equally sized landscape frame. Exact hard straight edges aligned to the grid, no padding, no borders, no gutters, no grid graphics, no text, no watermark, no people. Composition inside every tile is wide architectural photography with realistic daylight and materials. Realistic contemporary Mexico City residences, editorial architectural photography, varied look with crisp colors and warm neutral tones.
Subjects in exact order left to right, top to bottom:
Row 1: refined Polanco apartment with an oak floor, cream sofa and framed city view; elegant modern Mexico City townhouse exterior in limestone and glass with trees; black frame Polanco penthouse with rooftop terrace; cozy Condesa loft with exposed soft terracotta brick.
Row 2: neutral modern Roma Norte apartment with lots of light; late modernist Mexican family house exterior with garden and stucco; professional modern office with glass windows and desk; plant-filled sunny apartment in Nápoles.
Row 3: taupe apartment living room open to windows; modern stone kitchen and island; warm minimalist bedroom with walnut headboard; detail of a terrace with bougainvillea and a city skyline.
No stylized lens effects. Make all tiles equally sized.
```

</details>
