/* ==========================================================================
   Silros — Núcleo de creación de preferencias de Mercado Pago
   Se usa desde los dos adaptadores (Vercel y Netlify).

   SEGURIDAD: los precios NUNCA se toman del navegador. El cliente manda
   ids y cantidades; acá los revalidamos contra _precios.json, que se
   regenera con `node tools/sync-precios.mjs`.
   ========================================================================== */
import CATALOGO from "./_precios.json" with { type: "json" };
const PRECIOS = CATALOGO.productos;
const CONFIG  = CATALOGO.config;

const MP_API = "https://api.mercadopago.com/checkout/preferences";

export async function crearPreferencia(body, origin) {
  const token = process.env.MP_ACCESS_TOKEN;
  if (!token) {
    return { status: 500, json: { error: "Falta la variable MP_ACCESS_TOKEN" } };
  }

  const { items = [], envio = 0, comprador = {} } = body || {};
  if (!Array.isArray(items) || items.length === 0) {
    return { status: 400, json: { error: "El carrito está vacío" } };
  }
  if (items.length > 50) {
    return { status: 400, json: { error: "Demasiados ítems" } };
  }

  /* --- revalidación de precios contra el catálogo del servidor --- */
  const mpItems = [];
  for (const it of items) {
    const ref = PRECIOS[it.id];
    if (!ref) return { status: 400, json: { error: `Producto inexistente: ${it.id}` } };
    if (!ref.stock) return { status: 409, json: { error: `Sin stock: ${ref.nombre}` } };

    const qty = Number.parseInt(it.quantity, 10);
    if (!Number.isInteger(qty) || qty < 1 || qty > 20) {
      return { status: 400, json: { error: `Cantidad inválida para ${ref.nombre}` } };
    }
    mpItems.push({
      id: it.id,
      title: String(it.title || ref.nombre).slice(0, 250),
      quantity: qty,
      unit_price: ref.precio,          // ← precio del servidor, no el del cliente
      currency_id: CONFIG.moneda
    });
  }

  /* --- envío como ítem aparte, también revalidado --- */
  const subtotal = mpItems.reduce((n, i) => n + i.unit_price * i.quantity, 0);
  const costoEnvio = subtotal >= CONFIG.envioGratisDesde ? 0 : CONFIG.envioCosto;
  if (Number(envio) !== costoEnvio && Number(envio) !== 0) {
    return { status: 400, json: { error: "Costo de envío inconsistente" } };
  }
  if (costoEnvio > 0 && Number(envio) > 0) {
    mpItems.push({ id: "envio", title: "Envío a domicilio", quantity: 1,
                   unit_price: costoEnvio, currency_id: CONFIG.moneda });
  }

  const pref = {
    items: mpItems,
    payer: {
      name: String(comprador.nombre || "").slice(0, 100),
      email: String(comprador.email || "").slice(0, 120) || undefined,
      phone: { number: String(comprador.tel || "").slice(0, 30) }
    },
    back_urls: {
      success: `${origin}/gracias.html`,
      pending: `${origin}/gracias.html`,
      failure: `${origin}/gracias.html`
    },
    auto_return: "approved",
    statement_descriptor: "SILROS",
    external_reference: `silros-${Date.now()}`,
    metadata: {
      entrega: comprador.entrega || "retiro",
      direccion: comprador.direccion || "",
      localidad: comprador.localidad || "",
      notas: String(comprador.notas || "").slice(0, 500)
    }
  };

  const r = await fetch(MP_API, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
      "X-Idempotency-Key": pref.external_reference
    },
    body: JSON.stringify(pref)
  });

  const data = await r.json();
  if (!r.ok) {
    console.error("[Silros] Mercado Pago rechazó la preferencia:", data);
    return { status: 502, json: { error: "Mercado Pago rechazó la solicitud" } };
  }

  return {
    status: 200,
    json: {
      id: data.id,
      // sandbox_init_point mientras uses credenciales de prueba
      init_point: process.env.MP_SANDBOX === "1" ? data.sandbox_init_point : data.init_point
    }
  };
}
