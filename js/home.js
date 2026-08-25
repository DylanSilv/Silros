/* Silros — render de la portada */
(function () {
  "use strict";
  const { cardHTML, esc, $, $$ } = SilrosStore;

  /* Categorías */
  const cats = $("#cats");
  if (cats) {
    cats.innerHTML = SILROS_CATEGORIAS.map((c) => `
      <a class="cat" href="tienda.html#${c.id}">
        <img src="${c.img}" alt="${esc(c.nombre)}" loading="lazy">
        <span class="cat__label">${esc(c.nombre)}<small>${esc(c.desc)}</small></span>
      </a>`).join("");
  }

  /* Destacados */
  const dest = $("#destacados");
  if (dest) {
    const items = SILROS_PRODUCTS.filter((p) => p.destacado).slice(0, 8);
    dest.innerHTML = items.map(cardHTML).join("");
  }

  /* Contador real del catálogo */
  const link = $("#countLink");
  if (link) link.textContent = `Ver los ${SILROS_PRODUCTS.length} productos →`;

  /* Info del local */
  const info = $("#infoLocal");
  if (info) {
    const horarios = SILROS.horarios
      .map((h) => `${esc(h.dias)}: ${esc(h.horas)}`).join("<br>");
    info.innerHTML = `
      <div class="info__item">
        <h3>📍 Dirección</h3>
        <p><a href="${SILROS.mapa}" target="_blank" rel="noopener">${esc(SILROS.direccion)}</a><br>
           ${esc(SILROS.ciudad)}</p>
      </div>
      <div class="info__item">
        <h3>🕣 Horarios</h3>
        <p>${horarios}</p>
      </div>
      <div class="info__item">
        <h3>📞 Teléfonos</h3>
        <p>Celular: <a href="tel:+${SILROS.celularWa}">${esc(SILROS.celular)}</a><br>
           Fijo: <a href="tel:+598${SILROS.telefono.replace(/\s/g, "")}">${esc(SILROS.telefono)}</a></p>
      </div>
      <div class="info__item">
        <h3>📷 Redes</h3>
        <p>Seguinos en <a href="${SILROS.instagram}" target="_blank" rel="noopener">Instagram ${esc(SILROS.instagramUser)}</a>
           para ver los ingresos nuevos.</p>
      </div>`;
  }

  /* Contacto del footer */
  const foot = $("#footContacto");
  if (foot) {
    foot.innerHTML = `
      <li><a href="tel:+${SILROS.celularWa}">${esc(SILROS.celular)}</a></li>
      <li><a href="tel:+598${SILROS.telefono.replace(/\s/g, "")}">${esc(SILROS.telefono)}</a></li>
      <li><a href="${SILROS.mapa}" target="_blank" rel="noopener">${esc(SILROS.direccion)}</a></li>
      <li><a href="${SILROS.instagram}" target="_blank" rel="noopener">${esc(SILROS.instagramUser)}</a></li>`;
  }
})();
