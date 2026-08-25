/* ==========================================================================
   Silros — Configuración del negocio y catálogo
   Los datos de contacto salen del perfil real @silros_vyv.
   Para cargar productos reales: editá SILROS_PRODUCTS de abajo.
   ========================================================================== */

const SILROS = {
  nombre: "Silros",
  bajada: "Multimarca",
  descripcion: "Tienda multimarca de ropa y calzado",

  // --- Contacto (perfil de Instagram) ---
  celular: "095 019 168",
  celularWa: "59895019168",          // formato internacional para wa.me
  telefono: "2355 4202",
  waLinkDirecto: "https://wa.me/message/6F6VKTB2IB7EG1",
  instagram: "https://www.instagram.com/silros_vyv/",
  instagramUser: "@silros_vyv",

  // --- Local ---
  direccion: "Cno. Ariel 4811",
  ciudad: "Montevideo, Uruguay",
  mapa: "https://www.google.com/maps/search/?api=1&query=Cno.+Ariel+4811+Montevideo",
  horarios: [
    { dias: "Lunes a viernes", horas: "9:30 – 12:30 y 14:00 – 19:00" },
    { dias: "Sábados",         horas: "9:30 – 13:00" }   // ← CONFIRMAR: Instagram lo corta
  ],

  // --- Comercial ---
  moneda: "UYU",
  simbolo: "$",
  envioCosto: 190,
  envioGratisDesde: 2500,

  // --- Pagos (ver README) ---
  // Dejalo en "" y el checkout usa WhatsApp. Al desplegar la función
  // serverless, poné "/api/create-preference" para cobrar con Mercado Pago.
  apiPagos: ""
};

const SILROS_CATEGORIAS = [
  { id:"camperas",   nombre:"Camperas",   desc:"Abrigo",        img:"assets/fotos/cat-camperas.jpg" },
  { id:"calzado",    nombre:"Calzado",    desc:"Hombre y mujer", img:"assets/fotos/cat-calzado.jpg" },
  { id:"buzos",      nombre:"Buzos",      desc:"Canguro y liso", img:"assets/fotos/cat-buzos.jpg" },
  { id:"pantalones", nombre:"Pantalones", desc:"Jean y gabardina", img:"assets/fotos/cat-pantalones.jpg" },
  { id:"remeras",    nombre:"Remeras",    desc:"Manga corta",   img:"assets/fotos/cat-remeras.jpg" },
  { id:"accesorios", nombre:"Accesorios", desc:"Bolsos y gorros", img:"assets/fotos/cat-accesorios.jpg" }
];

/* Cada producto:
   id, nombre, marca, categoria, precio, precioAnterior (opcional),
   talles[], img, destacado, stock (false = agotado)                        */
const SILROS_PRODUCTS = [
  { id:"cam-01", nombre:"Campera puffer matelaseada", marca:"Kout", categoria:"camperas",
    precio:3890, precioAnterior:4590, talles:["S","M","L","XL"],
    img:"assets/fotos/camp-puffer.jpg", destacado:true, stock:true,
    desc:"Puffer liviana con relleno térmico, capucha desmontable y bolsillos con cierre." },

  { id:"cam-02", nombre:"Campera de jean forrada", marca:"Baxter", categoria:"camperas",
    precio:3290, talles:["S","M","L"], img:"assets/fotos/camp-jean.jpg",
    destacado:true, stock:true,
    desc:"Denim rígido con interior de corderito. Un clásico de entretiempo." },

  { id:"cam-03", nombre:"Rompeviento impermeable", marca:"Nexo", categoria:"camperas",
    precio:2790, talles:["M","L","XL"], img:"assets/fotos/camp-rompeviento.jpg",
    destacado:false, stock:true,
    desc:"Tela repelente al agua, capucha ajustable y puños elastizados." },

  { id:"cal-01", nombre:"Championes urbanos de cuero", marca:"Trend", categoria:"calzado",
    precio:4290, precioAnterior:4990, talles:["39","40","41","42","43"],
    img:"assets/fotos/cal-championes.jpg", destacado:true, stock:true,
    desc:"Cuero vacuno, suela de goma antideslizante y plantilla acolchada." },

  { id:"cal-02", nombre:"Zapatillas running mesh", marca:"Levit", categoria:"calzado",
    precio:3590, talles:["37","38","39","40","41"], img:"assets/fotos/cal-running.jpg",
    destacado:true, stock:true,
    desc:"Malla transpirable y amortiguación EVA. Livianas para uso diario." },

  { id:"cal-03", nombre:"Borcegos de cuero engrasado", marca:"Bruno", categoria:"calzado",
    precio:5190, talles:["40","41","42","43"], img:"assets/fotos/cal-borcegos.jpg",
    destacado:false, stock:true,
    desc:"Caña alta, costura reforzada y suela tractor." },

  { id:"cal-04", nombre:"Sandalias de cuero", marca:"Amaia", categoria:"calzado",
    precio:2190, talles:["36","37","38","39"], img:"assets/fotos/cal-sandalias.jpg",
    destacado:false, stock:false,
    desc:"Tiras de cuero natural con hebilla regulable." },

  { id:"buz-01", nombre:"Buzo canguro frisado", marca:"Kout", categoria:"buzos",
    precio:1890, talles:["S","M","L","XL"], img:"assets/fotos/buz-canguro.jpg",
    destacado:true, stock:true,
    desc:"Algodón frisado por dentro, capucha doble y bolsillo canguro." },

  { id:"buz-02", nombre:"Buzo cuello redondo liso", marca:"Basement", categoria:"buzos",
    precio:1590, precioAnterior:1990, talles:["S","M","L"],
    img:"assets/fotos/buz-cuello.jpg", destacado:false, stock:true,
    desc:"Corte recto, puños y cintura con elástico. Varios colores en local." },

  { id:"buz-03", nombre:"Buzo oversize estampado", marca:"Nexo", categoria:"buzos",
    precio:2090, talles:["M","L","XL"], img:"assets/fotos/buz-oversize.jpg",
    destacado:false, stock:true,
    desc:"Calce holgado con hombro caído y estampa frontal." },

  { id:"pan-01", nombre:"Jean recto azul clásico", marca:"Baxter", categoria:"pantalones",
    precio:2290, talles:["38","40","42","44","46"], img:"assets/fotos/pan-jean-recto.jpg",
    destacado:true, stock:true,
    desc:"Denim de algodón con leve elastano. Tiro medio, calce recto." },

  { id:"pan-02", nombre:"Jean mom tiro alto", marca:"Amaia", categoria:"pantalones",
    precio:2490, talles:["36","38","40","42"], img:"assets/fotos/pan-jean-mom.jpg",
    destacado:true, stock:true,
    desc:"Tiro alto, pierna amplia y dobladillo. Muy pedido." },

  { id:"pan-03", nombre:"Pantalón cargo gabardina", marca:"Nexo", categoria:"pantalones",
    precio:2190, talles:["38","40","42","44"], img:"assets/fotos/pan-cargo.jpg",
    destacado:false, stock:true,
    desc:"Gabardina resistente con bolsillos laterales y puño ajustable." },

  { id:"rem-01", nombre:"Remera algodón peinado", marca:"Basement", categoria:"remeras",
    precio:890, talles:["S","M","L","XL"], img:"assets/fotos/rem-blanca.jpg",
    destacado:true, stock:true,
    desc:"Algodón peinado 24/1, cuello reforzado. Colores lisos." },

  { id:"rem-02", nombre:"Remera oversize estampada", marca:"Trend", categoria:"remeras",
    precio:1190, precioAnterior:1490, talles:["M","L","XL"],
    img:"assets/fotos/rem-oversize.jpg", destacado:false, stock:true,
    desc:"Calce amplio, estampa serigrafiada que no se cuartea." },

  { id:"rem-03", nombre:"Remera lisa negra", marca:"Levit", categoria:"remeras",
    precio:790, talles:["S","M","L"], img:"assets/fotos/rem-negra.jpg",
    destacado:false, stock:true,
    desc:"Algodón liso de buen gramaje, corte clásico. Un básico de fondo de placard." },

  { id:"acc-01", nombre:"Bolso de lona reforzado", marca:"Nexo", categoria:"accesorios",
    precio:1690, talles:["Único"], img:"assets/fotos/acc-bolso.jpg",
    destacado:true, stock:true,
    desc:"Lona gruesa, cierre metálico y correa regulable al hombro." },

  { id:"acc-02", nombre:"Gorro de lana tejido", marca:"Amaia", categoria:"accesorios",
    precio:690, talles:["Único"], img:"assets/fotos/acc-gorro.jpg",
    destacado:false, stock:true,
    desc:"Tejido grueso con vuelta. Abriga de verdad." },

  { id:"acc-03", nombre:"Riñonera impermeable", marca:"Trend", categoria:"accesorios",
    precio:1090, talles:["Único"], img:"assets/fotos/acc-rinonera.jpg",
    destacado:false, stock:true,
    desc:"Nylon impermeable, tres compartimentos y correa ancha." }
];
