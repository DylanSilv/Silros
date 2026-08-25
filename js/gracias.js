/* Silros — página de confirmación */
(function () {
  "use strict";
  const { money, esc, $ } = SilrosStore;

  const params = new URLSearchParams(location.search);
  const status = params.get("status") || params.get("collection_status");
  const via    = params.get("via");
  const pagoId = params.get("payment_id") || params.get("collection_id");

  const titulo = $("#tituloGracias");
  const texto  = $("#textoGracias");
  const ref    = $("#refPago");

  /* Mercado Pago puede volver con pago pendiente o rechazado */
  if (status === "failure" || status === "rejected") {
    titulo.textContent = "El pago no se completó";
    texto.innerHTML = "No pudimos procesar el pago. Tu carrito sigue guardado: " +
      'podés <a class="link-more" href="checkout.html">intentar de nuevo</a> ' +
      "o escribirnos y lo coordinamos por WhatsApp.";
    return;
  }
  if (status === "pending" || status === "in_process") {
    titulo.textContent = "Tu pago está en proceso";
    texto.textContent = "Mercado Pago todavía lo está confirmando. " +
      "Apenas se acredite te escribimos por WhatsApp para coordinar la entrega.";
  } else if (via === "whatsapp") {
    titulo.textContent = "¡Pedido enviado!";
    texto.textContent = "Se abrió WhatsApp con el detalle de tu pedido. " +
      "Si no se abrió, escribinos con el botón de abajo y lo resolvemos.";
  }

  /* Si el pago salió bien, el carrito ya no se necesita */
  if (status === "approved" || status === "success") {
    try { localStorage.removeItem("silros_cart_v1"); } catch {}
  }

  /* Detalle del último pedido */
  let orden = null;
  try { orden = JSON.parse(sessionStorage.getItem("silros_last_order")); } catch {}

  let html = "";
  if (pagoId) {
    html += `<p class="notice" style="text-align:left">
      Comprobante de Mercado Pago: <strong>#${esc(pagoId)}</strong></p>`;
  }
  if (orden && orden.items && orden.items.length) {
    html += `<div class="notice" style="text-align:left">
      <strong>Detalle de tu pedido</strong>` +
      orden.items.map((i) =>
        `<div class="summary-line"><span>${i.qty}× ${esc(i.nombre)} · Talle ${esc(i.talle)}</span>
         <strong>${money(i.precio * i.qty)}</strong></div>`).join("") +
      `<div class="summary-line" style="border-top:1px solid var(--line);margin-top:.5rem;padding-top:.5rem">
         <span><strong>Total</strong></span><strong>${money(orden.total)}</strong></div>
       <p style="margin-top:.75rem">${
         orden.datos.entrega === "envio"
           ? "Envío a: " + esc(orden.datos.direccion) + ", " + esc(orden.datos.localidad)
           : "Retirás en Cno. Ariel 4811"}</p>
     </div>`;
  }
  ref.innerHTML = html;
})();
