# Áurea Joyería — Proyecto Web (5.º Semestre)

> Sitio web comercial e interactivo para **Áurea Joyería**, una *Maison* de alta joyería artesanal ubicada en Bocagrande, Cartagena de Indias. Desarrollado como proyecto académico de **5.º Semestre** utilizando tecnologías web estándar (**HTML5**, **CSS3** y **JavaScript Vanilla**) y desplegado en **GitHub Pages**.

---

## Demo en Línea

- **GitHub Pages:** [https://alfonsoenrique2.github.io/aurea-joyeria-web/](https://alfonsoenrique2.github.io/aurea-joyeria-web/)
- **Repositorio:** [https://github.com/Alfonsoenrique2/aurea-joyeria-web](https://github.com/Alfonsoenrique2/aurea-joyeria-web)

---

## Objetivo Académico (5.º Semestre)

Aplicar principios de diseño de interfaces, arquitectura modular en frontend sin frameworks externos, manipulación dinámica del DOM, persistencia local en el navegador (`localStorage`), validación de formularios y despliegue continuo de sitios estáticos en **GitHub Pages**.

---

## Funcionalidades Principales

1. **Catálogo Maestro de 256 Piezas Únicas**
   - Organizado en **6 categorías principales** (*Anillos*, *Collares y Dijes*, *Aretes y Piercings*, *Pulseras y Conjuntos*, *Relojes y Gemas*, *Caballero, Bebé & Maison*) con múltiples subcategorías especializadas.
   - Cada uno de los **256 productos** cuenta con su **propia fotografía real única** almacenada en `assets/images/products/`.

2. **Búsqueda, Filtros y Ordenamiento Dinámico**
   - Filtrado por categoría, subcategoría, búsqueda de texto en tiempo real, rango de presupuesto por botones o control deslizante (*slider*), solo favoritos y ordenamiento por destacados, precio o nombre (`A - Z`).
   - Paginación progresiva de 12 piezas por bloque (*Mostrar más piezas*).

3. **Conversor de Moneda (`COP` / `USD`)**
   - Cambio instantáneo de precios en todo el catálogo, comparador, modal de detalle y bolsa de compras, con preferencia guardada en `localStorage`.

4. **Detalle de Pieza, Grabado y Guía Interactiva de Tallas**
   - Selección de metal/acabado, talla/medida y grabado personalizado gratuito.
   - Calculadora interactiva de tallas integrada (anillos por contorno en mm o diámetro interno, y pulseras por contorno de muñeca en cm con tipo de ajuste).

5. **Favoritos y Comparador Lado a Lado**
   - Guardado persistente de piezas favoritas (`aurea_wishlist_v1`) y modal comparador de materiales, tallas y precios.

6. **Bolsa de Compras y Concierge por WhatsApp**
   - Carrito deslizable persistente (`aurea_shopping_cart_v2`) con control de cantidades, cálculo de subtotal, generación de código de reserva VIP (`AUR-PED-...`) y envío directo del pedido por **WhatsApp**.

7. **Secciones Informativas y Formulario de Contacto**
   - Secciones de *Privilegios de la Maison*, *Gemología* (diamantes GIA, esmeraldas de Muzo/Chivor, aleaciones 18k), *Atelier Bespoke*, *Nosotros* (contadores animados) y *Contacto* con validación en frontend y almacenamiento local de solicitudes.

---

## Tecnologías Utilizadas

- **HTML5** semántico y accesible (atributos ARIA, modales y navegación responsive).
- **CSS3** (`css/styles.css`, `css/animations.css`) con variables CSS, CSS Grid, Flexbox y diseño adaptativo.
- **JavaScript (ES6+)** modular sin dependencias externas (`js/products.js`, `js/cart.js`, `js/main.js`, `js/contact.js`).
- **Tipografías:** Google Fonts (*Cormorant Garamond* y *Plus Jakarta Sans*).
- **Almacenamiento Local:** `localStorage` para carrito, favoritos, moneda y solicitudes de contacto.
- **Despliegue:** GitHub Pages (rama `main`, raíz `/` con `.nojekyll`).

---

## Estructura del Proyecto

```text
aurea-joyeria-web/
├── .nojekyll               # Desactiva procesamiento Jekyll en GitHub Pages
├── index.html              # Estructura principal del sitio web
├── README.md               # Documentación del proyecto (5.º Semestre)
├── assets/
│   └── images/
│       ├── *.jpg           # Imágenes editoriales principales (hero y secciones)
│       └── products/       # 256 fotografías reales únicas (1 por artículo)
├── css/
│   ├── styles.css          # Estilos globales, catálogo, modales y responsive
│   └── animations.css      # Transiciones, reveal al hacer scroll y microinteracciones
└── js/
    ├── products.js         # Catálogo maestro de 256 productos, rangos y monedas
    ├── cart.js             # Lógica de bolsa de compras, totales y WhatsApp
    ├── main.js             # Filtros, comparador, calculadora de tallas y modales
    ├── contact.js          # Validación del formulario de cita privada y copia de correo
    └── product-artwork.js  # Módulo auxiliar de renderizado SVG
```

---

## Cómo Ejecutarlo Localmente

1. Clona este repositorio:
   ```bash
   git clone https://github.com/Alfonsoenrique2/aurea-joyeria-web.git
   cd aurea-joyeria-web
   ```
2. Abre `index.html` con **Live Server** (VS Code) o inicia un servidor HTTP local, por ejemplo con Python o Node:
   ```bash
   python -m http.server 8080
   ```
3. Visita `http://localhost:8080` en tu navegador.

---

## Autor y Contacto

- **Estudiante / Desarrollador:** Alfonso Enrique ([Alfonsoenrique2](https://github.com/Alfonsoenrique2))
- **Semestre:** 5.º Semestre
- **Correo:** `alfonsoenrique2007@icloud.com`
- **Teléfono / WhatsApp Concierge:** `+57 312 575 2149`
