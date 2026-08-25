/* Silros — catálogo: filtros, orden y render */
(function () {
  "use strict";
  const { cardHTML, esc, $, $$ } = SilrosStore;

  const grid  = $("#grid");
  const vacio = $("#vacio");
  const chips = $("#chips");
  const orden = $("#orden");
  const count = $("#count");
  if (!grid) return;

  let filtro = "todos";

  /* Chips de categoría */
  chips.innerHTML =
    `<button class="chip" data-cat="todos" aria-pressed="true">Todos</button>` +
    SILROS_CATEGORIAS.map((c) =>
      `<button class="chip" data-cat="${c.id}" aria-pressed="false">${esc(c.nombre)}</button>`
    ).join("");

  /* Si llegan con #camperas desde la portada */
  const hash = location.hash.replace("#", "");
  if (hash && SILROS_CATEGORIAS.some((c) => c.id === hash)) filtro = hash;

  function ordenar(lista) {
    const v = orden.value;
    const out = [...lista];
    if (v === "precio-asc")  out.sort((a, b) => a.precio - b.precio);
    if (v === "precio-desc") out.sort((a, b) => b.precio - a.precio);
    if (v === "nombre")      out.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    if (v === "destacados")  out.sort((a, b) => (b.destacado - a.destacado) || (a.precio - b.precio));
    return out;
  }

  function render() {
    $$(".chip", chips).forEach((c) =>
      c.setAttribute("aria-pressed", String(c.dataset.cat === filtro)));

    const lista = ordenar(
      filtro === "todos"
        ? SILROS_PRODUCTS
        : SILROS_PRODUCTS.filter((p) => p.categoria === filtro)
    );

    grid.innerHTML = lista.map(cardHTML).join("");
    grid.hidden = lista.length === 0;
    vacio.hidden = lista.length !== 0;

    const n = lista.length;
    count.textContent = n === 1 ? "1 producto" : `${n} productos`;
  }

  chips.addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (!b) return;
    filtro = b.dataset.cat;
    // en móvil la fila de chips se desplaza: dejamos el activo a la vista
    b.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
    history.replaceState(null, "", filtro === "todos" ? location.pathname : "#" + filtro);
    render();
  });

  orden.addEventListener("change", render);
  window.addEventListener("hashchange", () => {
    const h = location.hash.replace("#", "") || "todos";
    filtro = SILROS_CATEGORIAS.some((c) => c.id === h) ? h : "todos";
    render();
  });

  render();
})();
