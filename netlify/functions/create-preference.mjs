/* Silros — endpoint de pago para Netlify  →  POST /api/create-preference */
import { crearPreferencia } from "../../api/_core.mjs";

export default async (req) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Método no permitido" }), {
      status: 405, headers: { "Content-Type": "application/json", Allow: "POST" }
    });
  }
  try {
    const body = await req.json();
    const origin = new URL(req.url).origin;
    const { status, json } = await crearPreferencia(body, origin);
    return new Response(JSON.stringify(json), {
      status, headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    console.error("[Silros]", err);
    return new Response(JSON.stringify({ error: "Error interno" }), {
      status: 500, headers: { "Content-Type": "application/json" }
    });
  }
};

export const config = { path: "/api/create-preference" };
