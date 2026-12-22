# SOLÉRA — Private Island Resort

Sitio web editorial e interactivo para **SOLÉRA**, un resort ficticio de isla privada en las Maldivas (*"A world apart. A place of your own."*). Diseñado para transmitir calma, arquitectura orgánica y lujo silencioso mediante fotografía de alta resolución, tipografía editorial, transiciones coreografiadas y una maqueta 3D interactiva del atolón.

---

## Características principales

- **Portada cinematográfica, audio ambiente y clima en vivo**
  - Cortina de apertura tipográfica y video aéreo de Maldivas en loop con respaldo fotográfico y parallax vinculado al scroll.
  - Animación individual por letra en el logotipo `SOLÉRA` tanto al aparecer como al pasar el cursor.
  - Música ambiente de tres pistas reproducidas en loop continuo, con botón para activar o silenciar en el navbar.
  - Panel de condiciones en Maldivas (temperatura, sensación térmica, viento, estado del mar, curva de mareas y pronóstico de 6 horas) con reloj local en vivo (`MVT`), glifos SVG animados y actualización manual.

- **The Art of Escape & A Different Rhythm**
  - Composición editorial asimétrica con imágenes de profundidad parallax y efectos de hover suaves.
  - Recorrido visual por cuatro momentos del día (*Dawn*, *Midday*, *Dusk*, *Night*) guiado por un arco solar sincronizado con el desplazamiento.

- **Private Sanctuaries**
  - Galería en arco de gran formato para explorar las categorías de residencias (*Ocean Villa*, *Beach Villa*, *Grand Residence*), con pestañas animadas, tira de miniaturas, transiciones fluidas y ficha técnica de cada villa.

- **Beyond the Island**
  - Cuatro tarjetas fotográficas inmersivas y sin bordes flotando sobre el fondo de arena, que se expanden suavemente para mostrar la descripción completa y el acceso directo a reservas.

- **Our Philosophy**
  - Narrativa horizontal anclada al scroll vertical que recorre los pilares arquitectónicos y ambientales del resort.

- **Discover the Island (Experiencia 3D interactiva)**
  - Escena WebGL del atolón construida con Three.js y React Three Fiber, con vegetación tropical, corales sumergidos, muelles iluminados, aves en vuelo y nubes suaves.
  - Permite rotar libremente, hacer zoom con la rueda del mouse o gesto táctil y viajar entre seis zonas de la isla mediante controles interactivos, además de cargar modelos `.glb` personalizados.

- **Your Private Escape (Formulario de consulta)**
  - Validación en tiempo real, selector de fechas, contador de huéspedes, tipo de alojamiento y etiquetas flotantes con animación ondulada carácter por carácter.
  - *Nota*: El envío se simula localmente en el navegador sin transmitir datos a servidores externos.

- **Diseño adaptable y accesibilidad**
  - Navegación en cápsula flotante en escritorio y menú desplegable a pantalla completa en móvil.
  - Soporte para `prefers-reduced-motion`, navegación por teclado y diseño optimizado para pantallas móviles y de escritorio.

---

## Identidad visual

| Elemento | Valor |
| --- | --- |
| Ivory | `#F5F2EA` |
| Sand | `#D8CDBA` |
| Lagoon | `#789C91` |
| Deep Palm | `#183D35` |
| Bronze | `#9A835E` |
| Tipografía display | `Cormorant Garamond` |
| Tipografía interfaz | `Manrope` |

---

## Tecnologías utilizadas

- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS v4**
- **Three.js**, **React Three Fiber** y **Drei** (escena 3D de la isla)
- **GSAP** + **ScrollTrigger** + **@gsap/react** (animaciones de scroll y secuencias)
- **Lenis** (desplazamiento suave sincronizado con ScrollTrigger)
- **Motion** (microinteracciones, transiciones de estado y glifos animados)
- **lucide-react** y **react-icons** (iconografía)

---

## Estructura del proyecto

```text
src/
├── animations/      # Configuración de GSAP, Lenis, cámara 3D y Motion
├── assets/          # Imágenes de fondo locales optimizadas
├── components/
│   ├── buttons/     # Botones editoriales reutilizables
│   ├── layout/      # Header, Footer y menú móvil
│   ├── overlays/    # Cortina inicial y widget de clima/mareas
│   └── typography/  # Encabezados y animaciones de texto
├── data/            # Catálogo de villas, experiencias y zonas 3D
├── experience/      # Escena WebGL, iluminación, modelo y marcadores 3D
├── hooks/           # Hooks de clima marino, visibilidad y reduced motion
├── sections/        # Secciones principales del recorrido
└── utils/           # Utilidades para recursos multimedia
```

---

## Scripts disponibles

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Compilar para producción
npm run build

# Previsualizar build de producción
npm run preview

# Comprobar tipos de TypeScript
npm run lint
```

---

## Aviso

**SOLÉRA** es un proyecto conceptual de diseño y desarrollo web; no representa un resort real ni procesa reservas reales.
