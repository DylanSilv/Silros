# Silros — Multimarca

Sitio de e-commerce para **Silros Multimarca**, tienda de ropa y calzado en
Cno. Ariel 4811, Montevideo. HTML, CSS y JavaScript puro: no hay build, no hay
dependencias, no hay framework. Se abre y funciona.

---

## ⚠️ Antes de publicarlo, revisá esto

Los datos de contacto salieron del perfil real de Instagram
[@silros_vyv](https://www.instagram.com/silros_vyv/). **El catálogo, en cambio,
es de relleno**: marcas, precios, descripciones y stock son inventados para que
el sitio se vea completo. Hay que reemplazarlos por los productos reales.

| Qué | Dónde | Estado |
|---|---|---|
| Teléfonos, dirección, Instagram | `js/data.js` → `SILROS` | ✅ Reales |
| Horario de lunes a viernes | `js/data.js` → `horarios` | ✅ Real |
| **Horario del sábado** | `js/data.js` → `horarios` | ⚠️ **Confirmar** — Instagram cortaba el texto |
| **Productos, precios, marcas** | `js/data.js` → `SILROS_PRODUCTS` | ⚠️ **Inventados** |
| **Fotos de producto** | `assets/fotos/` | ⚠️ **Banco de imágenes**, no son las prendas reales |
| Costo de envío y monto de envío gratis | `js/data.js` → `envioCosto` / `envioGratisDesde` | ⚠️ Definir |

---

## Cómo verlo en tu máquina

No lo abras con doble clic (`file://` rompe el carrito). Levantá un servidor:

```bash
cd ~/Desktop/Silros && python3 -m http.server 4174
```

Y entrá a <http://localhost:4174>.

---

## Estructura

```
Silros/
├── index.html          Portada
├── tienda.html         Catálogo con filtros y orden
├── checkout.html       Datos del cliente + pago
├── gracias.html        Confirmación (vuelve acá Mercado Pago)
├── css/
│   ├── styles.css          Todo el diseño. Las variables están al inicio.
│   └── styles-v1-backup.css Diseño anterior, por si querés volver
├── js/
│   ├── data.js         ← EL ARCHIVO QUE VAS A EDITAR: negocio y productos
│   ├── store.js        Carrito, drawer, utilidades
│   ├── home.js         Render de la portada
│   ├── tienda.js       Filtros y orden del catálogo
│   ├── checkout.js     Validación y pago
│   └── gracias.js      Confirmación
├── api/
│   ├── _core.mjs           Lógica de Mercado Pago
│   ├── _precios.mjs        Precios del servidor (generado)
│   └── create-preference.mjs Endpoint para Vercel
├── netlify/functions/create-preference.mjs   Endpoint para Netlify
├── tools/sync-precios.mjs  Regenera _precios.mjs
└── assets/             Logo e imágenes
```

---

## Cargar los productos reales

Editá `js/data.js`. Cada producto se ve así:

```js
{ id:"cam-01", nombre:"Campera puffer matelaseada", marca:"Kout",
  categoria:"camperas", precio:3890, precioAnterior:4590,
  talles:["S","M","L","XL"], img:"assets/products/campera.svg",
  destacado:true, stock:true, desc:"Puffer liviana con relleno térmico." }
```

- `id` — único, no lo repitas ni lo cambies una vez publicado.
- `precioAnterior` — opcional. Si lo ponés, aparece tachado y se calcula el `-%`.
- `destacado: true` — sale en la portada.
- `stock: false` — muestra "Agotado" y cambia el botón por "Consultar stock".
- `categoria` — tiene que coincidir con un `id` de `SILROS_CATEGORIAS`.

**Después de tocar precios o stock, corré siempre:**

```bash
node tools/sync-precios.mjs
```

Eso regenera `api/_precios.mjs`, que es lo que el servidor usa para cobrar.
Si no lo corrés, el sitio muestra el precio nuevo pero cobra el viejo.

### Las fotos

Las 26 imágenes de `assets/fotos/` salieron de **Pexels**, cuya licencia permite
uso comercial, sin atribución y con modificaciones. No hay nada que pagar ni que
acreditar.

**Pero no son las prendas de Silros.** Son fotos de banco elegidas para que cada
producto se parezca a lo que dice ser. Sirven para mostrar el sitio y para salir
a la calle mientras tanto, pero **antes de vender en serio hay que reemplazarlas
por las prendas reales**: si el cliente recibe algo distinto a la foto, es un
problema de verdad, no estético.

Tamaños usados: productos 700×700 (cuadrado), categorías 600×750, hero 900×1100.
Pesan 1,7 MB en total, unos 68 KB cada una, y las de producto cargan en diferido.

**Para poner las reales:** guardá el `.jpg` en `assets/fotos/` y cambiá el `img`
del producto en `js/data.js`. Recortalas **cuadradas** (por ejemplo 900×900) —
la tarjeta recorta al centro, así que dejá la prenda centrada. Con luz pareja y
fondo liso el resultado mejora muchísimo.

Los dibujos vectoriales originales quedaron en `assets/products/` por si querés
volver al estilo ilustrado.

---

## Publicarlo

### Opción rápida, sin cobro online (GitHub Pages / Netlify Drop)

Subí la carpeta tal cual. El checkout cierra los pedidos por WhatsApp con el
detalle armado. No hace falta configurar nada.

### Con cobro online (Netlify o Vercel)

El token de Mercado Pago **no puede ir en el JavaScript del navegador**:
cualquiera lo lee con F12 y opera contra tu cuenta. Por eso la preferencia de
pago la crea una función del lado del servidor, que además **revalida los
precios** contra `api/_precios.mjs` — si alguien edita el precio en el
navegador, el servidor cobra igual el correcto.

1. Sacá tus credenciales en <https://www.mercadopago.com.uy/developers/panel>.
2. Cargá las variables de entorno en el panel de Netlify o Vercel:

   | Variable | Valor |
   |---|---|
   | `MP_ACCESS_TOKEN` | Tu Access Token (empieza con `APP_USR-` o `TEST-`) |
   | `MP_SANDBOX` | `1` mientras probás con credenciales de prueba, borrala en producción |

3. En `js/data.js` poné:

   ```js
   apiPagos: "/api/create-preference"
   ```

4. Desplegá. Netlify toma `netlify.toml` y la función de `netlify/functions/`.
   Vercel toma `api/create-preference.mjs` automáticamente.

> Los archivos de `api/` usan extensión **`.mjs`** a propósito. El proyecto no
> tiene `package.json`, así que Node interpretaría un `.js` como CommonJS y
> `export default` rompería la función al cargarla. Si renombrás alguno a `.js`,
> el endpoint devuelve `FUNCTION_INVOCATION_FAILED`.

Probá primero con credenciales de prueba y las
[tarjetas de test](https://www.mercadopago.com.uy/developers/es/docs/checkout-pro/additional-content/test-cards).

Si la función falla o no está configurada, el checkout **cae solo a WhatsApp**:
el cliente nunca queda en una pantalla rota.

---

## El diseño

Dirección visual minimalista: fondo gris muy claro, tipografía grande y apretada
(Inter 800), mucho aire, botones píldora oscuros, header flotante y el producto
recortado sobre un círculo degradé. El bordó del logo funciona como **acento**
—precios en oferta, categorías activas, contador del carrito— y no como fondo,
que es lo que mantiene el aire limpio.

El único elemento que conserva la serif es el logotipo `SILROS`, porque es la
marca real.

Todo se controla desde las variables de arriba de `css/styles.css`:

```css
--wine:#610212;   /* bordó del logo, sacado del perfil de Instagram */
--bg:#F4F4F5;     /* gris de fondo */
--ink:#18181B;    /* negro de títulos y botones */
```

Cambiás esas variables y cambia el sitio entero.

En `css/styles-v1-backup.css` quedó la versión anterior del diseño (bordó
protagonista, títulos con serif) por si querés volver: se activa cambiando el
nombre del archivo en el `<link>` de los cuatro HTML.

### Responsive

Probado sin desborde horizontal en 320, 360, 375, 414, 600, 768, 900, 1024,
1280, 1440 y 1920 px, en las tres páginas.

| Ancho | Productos | Categorías | Menú |
|---|---|---|---|
| ≥ 1000px | 4–5 por fila | 6 en una fila | Barra horizontal |
| 760 – 1000px | 3 por fila | 3 + 3 | Barra horizontal |
| < 760px | 2 por fila | 2 por fila | Hamburguesa |

Criterios que conviene no romper al editar:

- **Todo lo que se toca mide 44px o más** (botones, selects, chips, íconos).
- **Los campos del formulario usan 16px en móvil.** Con menos, iOS hace zoom
  solo al enfocarlos y descoloca la página.
- **El menú móvil se ancla al header con `top:100%`**, no a una distancia fija.
  Ojo: el bloque contenedor es `.header__inner`, no `.header`, porque su
  `backdrop-filter` lo convierte en uno.
- **Los filtros del catálogo se desplazan en horizontal** en móvil, dentro de su
  propio contenedor. Que un chip quede fuera de pantalla es esperado; lo que
  nunca debe pasar es que scrollee la página entera.
- **Las categorías usan columnas fijas** (6 / 3 / 2) en vez de `auto-fit`, para
  que las seis siempre cierren en filas parejas.

### Caché

Los HTML apuntan a `css/styles.css?v=15`, `js/data.js?v=2`, `js/store.js?v=3` y
`js/tienda.js?v=2`. **Cada vez que edites esos archivos, subí el número** en los
cuatro HTML. Si no, los navegadores que ya visitaron el sitio siguen mostrando
la versión vieja.

---

## Cosas que quedaron afuera

- **Panel de administración**: los productos se cargan editando `js/data.js`.
  Para que Silros los cargue sola hay que agregar una base de datos.
- **Control de stock real**: `stock` es un `true/false` manual, no descuenta
  unidades al vender.
- **Webhook de Mercado Pago**: hoy la confirmación llega por la pantalla de
  retorno. Para registrar el pago automáticamente hay que sumar un endpoint de
  notificaciones.
