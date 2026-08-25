/* ==========================================================================
   Silros — Checkout
   Si SILROS.apiPagos está configurado, cobra con Mercado Pago vía la función
   serverless. Si no, el pedido se cierra por WhatsApp (fallback automático).
   ========================================================================== */
(function () {
  "use strict";
  const { Cart, money, esc, waPedido, $, $$ } = SilrosStore;

  const form    = $("#formPedido");
  const wrap    = $("#checkout");
  const vacio   = $("#carritoVacio");
  const resumen = $("#resumen");
  const acciones= $("#accionesPago");
  const aviso   = $("#avisoPago");
  if (!form) return;

  const conPagoOnline = Boolean(SILROS.apiPagos);

  /* ---------- estado del formulario ---------- */
  const datos = () => ({
    nombre:    $("#nombre").value.trim(),
    tel:       $("#tel").value.trim(),
    email:     $("#email").value.trim(),
    entrega:   form.querySelector('input[name="entrega"]:checked').value,
    direccion: $("#direccion").value.trim(),
    localidad: $("#localidad").value.trim(),
    cp:        $("#cp").value.trim(),
    notas:     $("#notas").value.trim()
  });

  const envioActual = () => {
    const d = datos();
    if (d.entrega === "retiro") return 0;
    return Cart.subtotal() >= SILROS.envioGratisDesde ? 0 : SILROS.envioCosto;
  };
  const totalActual = () => Cart.subtotal() + envioActual();

  /* ---------- validación ---------- */
  function setError(campo, msg) {
    const el = $(`[data-error="${campo}"]`);
    const input = $("#" + campo);
    if (el) el.textContent = msg || "";
    if (input) input.setAttribute("aria-invalid", msg ? "true" : "false");
    return !msg;
  }

  function validar(mostrar = true) {
    const d = datos();
    const errs = {};
    if (d.nombre.length < 3) errs.nombre = "Poné tu nombre completo";
    if (d.tel.replace(/\D/g, "").length < 8) errs.tel = "Necesitamos un teléfono válido";
    if (d.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) errs.email = "Revisá el email";
    if (d.entrega === "envio") {
      if (d.direccion.length < 5) errs.direccion = "Indicá calle y número";
      if (d.localidad.length < 3) errs.localidad = "Indicá la localidad";
    }
    if (mostrar) {
      ["nombre","tel","email","direccion","localidad","cp"].forEach((c) => setError(c, errs[c]));
      const first = Object.keys(errs)[0];
      if (first) $("#" + first)?.focus();
    }
    return Object.keys(errs).length === 0;
  }

  /* ---------- resumen ---------- */
  function pintarResumen() {
    const items = Cart.items();
    if (!items.length) {
      wrap.hidden = true;
      vacio.hidden = false;
      return;
    }
    wrap.hidden = false;
    vacio.hidden = true;

    const envio = envioActual();
    resumen.innerHTML =
      items.map((i) => `
        <div class="summary-line">
          <span>${i.qty}× ${esc(i.nombre)}<br>
            <small style="color:var(--ink-mute)">${esc(i.marca)} · Talle ${esc(i.talle)}</small></span>
          <strong>${money(i.precio * i.qty)}</strong>
        </div>`).join("") +
      `<div class="totals" style="margin-top:var(--sp-4)">
         <div class="totals__row"><span>Subtotal</span><span>${money(Cart.subtotal())}</span></div>
         <div class="totals__row"><span>Envío</span>
           <span>${envio === 0 ? "Sin costo" : money(envio)}</span></div>
         <div class="totals__row totals__row--grand"><span>Total</span>
           <span>${money(totalActual())}</span></div>
       </div>`;

    $("#costoEnvioLabel").textContent =
      Cart.subtotal() >= SILROS.envioGratisDesde
        ? "A todo el país · Bonificado por tu compra"
        : `A todo el país · ${money(SILROS.envioCosto)}`;
  }

  /* ---------- acciones ---------- */
  function pintarAcciones() {
    acciones.innerHTML = conPagoOnline
      ? `<button type="button" class="btn btn--primary btn--block" id="btnPagar">
           Pagar con Mercado Pago
         </button>
         <p style="text-align:center;margin:.75rem 0 0">
           <button type="button" class="link-more" id="btnWa"
                   style="background:none;border:none;cursor:pointer">
             Prefiero coordinar por WhatsApp
           </button>
         </p>`
      : `<button type="button" class="btn btn--wa btn--block" id="btnWa">
           Enviar pedido por WhatsApp
         </button>`;

    aviso.innerHTML = conPagoOnline
      ? `Vas a pagar en el sitio seguro de Mercado Pago. Aceptamos tarjetas de
         crédito, débito y dinero en cuenta. También podés coordinar transferencia
         o efectivo por WhatsApp.`
      : `<strong>Cobro online todavía no conectado.</strong> Al enviar el pedido te
         escribimos por WhatsApp para coordinar el pago (transferencia, débito o
         efectivo en el local) y la entrega. Ver <code>README.md</code> para activar
         Mercado Pago.`;
  }

  /* ---------- WhatsApp ---------- */
  function cerrarPorWhatsApp() {
    if (!validar()) return;
    const d = datos();
    const url = waPedido(d);
    guardarPedido(d, "whatsapp");
    window.open(url, "_blank", "noopener");
    Cart.clear();
    location.href = "gracias.html?via=whatsapp";
  }

  /* ---------- Mercado Pago ---------- */
  async function pagarOnline() {
    if (!validar()) return;
    const btn = $("#btnPagar");
    const original = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Generando el pago…";

    const d = datos();
    try {
      const r = await fetch(SILROS.apiPagos, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: Cart.items().map((i) => ({
            id: i.id, title: `${i.nombre} (${i.marca}) - Talle ${i.talle}`,
            quantity: i.qty, unit_price: i.precio
          })),
          envio: envioActual(),
          comprador: d
        })
      });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const data = await r.json();
      if (!data.init_point) throw new Error("Respuesta sin init_point");
      guardarPedido(d, "mercadopago");
      location.href = data.init_point;
    } catch (err) {
      console.error("[Silros] Falló el cobro online:", err);
      btn.disabled = false;
      btn.textContent = original;
      aviso.innerHTML = `<strong>No pudimos abrir el pago online.</strong>
        Cerrá el pedido por WhatsApp y lo resolvemos al toque.`;
      SilrosStore.toast("No se pudo iniciar el pago. Probá por WhatsApp.");
    }
  }

  /* Guarda el pedido para mostrarlo en gracias.html */
  function guardarPedido(d, via) {
    try {
      sessionStorage.setItem("silros_last_order", JSON.stringify({
        via, datos: d, items: Cart.items(),
        subtotal: Cart.subtotal(), envio: envioActual(), total: totalActual(),
        fecha: new Date().toISOString()
      }));
    } catch {}
  }

  /* ---------- eventos ---------- */
  form.addEventListener("change", (e) => {
    if (e.target.name === "entrega") {
      $("#camposEnvio").hidden = e.target.value !== "envio";
      pintarResumen();
    }
  });
  form.addEventListener("input", (e) => {
    if (e.target.getAttribute("aria-invalid") === "true") validar();
  });
  form.addEventListener("submit", (e) => e.preventDefault());

  acciones.addEventListener("click", (e) => {
    if (e.target.closest("#btnWa"))    cerrarPorWhatsApp();
    if (e.target.closest("#btnPagar")) pagarOnline();
  });

  document.addEventListener("cart:change", pintarResumen);

  pintarAcciones();
  pintarResumen();
})();
