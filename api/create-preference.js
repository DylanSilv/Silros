/* Silros — endpoint de pago para Vercel  →  POST /api/create-preference */
import { crearPreferencia } from "./_core.mjs";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Método no permitido" });
  }
  const proto = req.headers["x-forwarded-proto"] || "https";
  const origin = `${proto}://${req.headers.host}`;
  try {
    const { status, json } = await crearPreferencia(req.body, origin);
    return res.status(status).json(json);
  } catch (err) {
    console.error("[Silros]", err);
    return res.status(500).json({ error: "Error interno" });
  }
}
