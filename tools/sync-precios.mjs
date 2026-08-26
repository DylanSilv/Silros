/* ==========================================================================
   Silros — Regenera api/_precios.json a partir de js/data.js
   Ejecutar cada vez que cambies precios, stock o costos de envío:
       node tools/sync-precios.mjs
   Así el servidor cobra siempre el precio real, aunque toqueteen el navegador.
   ========================================================================== */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const codigo = readFileSync(join(raiz, "js/data.js"), "utf8");

// data.js sólo declara constantes: lo evaluamos y extraemos lo que necesitamos.
const { SILROS, SILROS_PRODUCTS } =
  new Function(`${codigo}; return { SILROS, SILROS_PRODUCTS };`)();

const salida = {
  config: {
    moneda: SILROS.moneda,
    envioCosto: SILROS.envioCosto,
    envioGratisDesde: SILROS.envioGratisDesde
  },
  productos: Object.fromEntries(
    SILROS_PRODUCTS.map((p) => [p.id, {
      nombre: p.nombre, precio: p.precio, stock: p.stock !== false
    }])
  )
};

// Se emite como módulo ESM (no JSON) para que cualquier empaquetador lo
// incluya sin depender de los import attributes.
writeFileSync(join(raiz, "api/_precios.mjs"),
  "/* Generado por tools/sync-precios.mjs — no editar a mano. */\n" +
  "export default " + JSON.stringify(salida, null, 2) + ";\n");
console.log(`✓ api/_precios.mjs actualizado — ${SILROS_PRODUCTS.length} productos, ` +
            `envío $${SILROS.envioCosto} (gratis desde $${SILROS.envioGratisDesde})`);
