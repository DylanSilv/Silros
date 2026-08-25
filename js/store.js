/* ==========================================================================
   Silros — Motor común: carrito, drawer, header, utilidades
   No requiere build ni dependencias. Estado en localStorage.
   ========================================================================== */
(function () {
  "use strict";

  const KEY = "silros_cart_v1";
  const fmt = new Intl.NumberFormat("es-UY", { minimumFractionDigits: 0 });

  /* ---------- utilidades ---------- */
  const money = (n) => SILROS.simbolo + fmt.format(Math.round(n));
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (m) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const findProduct = (id) => SILROS_PRODUCTS.find((p) => p.id === id);

  /* ---------- estado ---------- */
  function read() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; }
    catch { return []; }
  }
  function write(items) {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {}
    paint();
    document.dispatchEvent(new CustomEvent("cart:change", { detail: items }));
  }

  const Cart = {
    items: () => read(),
    count: () => read().reduce((n, i) => n + i.qty, 0),
    subtotal: () => read().reduce((n, i) => n + i.precio * i.qty, 0),
    shipping() {
      const s = this.subtotal();
      if (s === 0) return 0;
      return s >= SILROS.envioGratisDesde ? 0 : SILROS.envioCosto;
    },
    total() { return this.subtotal() + this.shipping(); },

    add(id, talle, qty = 1) {
      const p = findProduct(id);
      if (!p || !p.stock) return;
      const items = read();
      const key = id + "|" + talle;
      const hit = items.find((i) => i.key === key);
      if (hit) hit.qty += qty;
      else items.push({ key, id, talle, qty, nombre: p.nombre, marca: p.marca,
                        precio: p.precio, img: p.img });
      write(items);
      toast(`${p.nombre} agregado al carrito`);
    },
    setQty(key, qty) {
      let items = read();
      const hit = items.find((i) => i.key === key);
      if (!hit) return;
      hit.qty = qty;
      if (hit.qty < 1) items = items.filter((i) => i.key !== key);
      write(items);
    },
    remove(key) { write(read().filter((i) => i.key !== key)); },
    clear() { write([]); }
  };

  /* ---------- toast ---------- */
  let toastEl, toastTimer;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    void toastEl.offsetWidth;              // fuerza reflow para que la transición corra
    toastEl.classList.add("is-open");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-open"), 2600);
  }

  /* ---------- tarjeta de producto ---------- */
  function cardHTML(p) {
    const off = p.precioAnterior
      ? Math.round((1 - p.precio / p.precioAnterior) * 100) : 0;
    const badges = [];
    if (!p.stock) badges.push('<span class="badge badge--out">Agotado</span>');
    else if (off) badges.push(`<span class="badge badge--sale">-${off}%</span>`);
    else if (p.destacado) badges.push('<span class="badge">Destacado</span>');

    const talles = p.talles.length > 1 && p.stock
      ? `<select class="select js-size" aria-label="Talle de ${esc(p.nombre)}">
           ${p.talles.map((t) => `<option value="${esc(t)}">Talle ${esc(t)}</option>`).join("")}
         </select>`
      : `<div class="card__sizes">${p.talles.map((t) =>
           `<span class="chip-size">${esc(t)}</span>`).join("")}</div>`;

    return `
      <article class="card" data-id="${p.id}">
        <div class="card__media">
          <img src="${p.img}" alt="${esc(p.nombre)}" loading="lazy" width="400" height="500">
          <div class="card__badges">${badges.join("")}</div>
        </div>
        <div class="card__body">
          <span class="card__brand">${esc(p.marca)}</span>
          <h3 class="card__name">${esc(p.nombre)}</h3>
          <div class="card__prices">
            <span class="card__price">${money(p.precio)}</span>
            ${p.precioAnterior
              ? `<span class="card__price--old">${money(p.precioAnterior)}</span>` : ""}
          </div>
          ${talles}
          <div class="card__foot">
            ${p.stock
              ? `<button class="btn btn--primary btn--block js-add">Agregar</button>`
              : `<a class="btn btn--ghost btn--block" target="_blank" rel="noopener"
                    href="${waLink(`Hola! Quería consultar si les entra stock de "${p.nombre}" (${p.marca}).`)}">Consultar stock</a>`}
          </div>
        </div>
      </article>`;
  }

  /* ---------- WhatsApp ---------- */
  function waLink(texto) {
    return `https://wa.me/${SILROS.celularWa}?text=${encodeURIComponent(texto)}`;
  }
  function waPedido(datos) {
    const items = Cart.items();
    if (!items.length) return waLink("Hola! Quería hacer una consulta.");
    const lineas = items.map((i) =>
      `• ${i.qty}x ${i.nombre} (${i.marca}) — talle ${i.talle} — ${money(i.precio * i.qty)}`);
    let t = `¡Hola Silros! Quiero hacer este pedido:\n\n${lineas.join("\n")}\n\n`;
    t += `Subtotal: ${money(Cart.subtotal())}\n`;
    t += `Envío: ${Cart.shipping() === 0 ? "a coordinar / bonificado" : money(Cart.shipping())}\n`;
    t += `TOTAL: ${money(Cart.total())}`;
    if (datos) {
      t += `\n\n— Mis datos —\nNombre: ${datos.nombre}\nTeléfono: ${datos.tel}`;
      if (datos.entrega === "envio")
        t += `\nEnvío a: ${datos.direccion}, ${datos.localidad}`;
      else t += `\nRetiro en el local`;
      if (datos.notas) t += `\nNotas: ${datos.notas}`;
    }
    return waLink(t);
  }

  /* ---------- drawer del carrito ---------- */
  function drawerHTML() {
    return `
      <div class="overlay" id="cartOverlay" hidden></div>
      <aside class="drawer" id="cartDrawer" role="dialog" aria-modal="true"
             aria-labelledby="cartTitle" hidden>
        <header class="drawer__head">
          <h2 id="cartTitle">Tu carrito</h2>
          <button class="close-btn" id="cartClose" aria-label="Cerrar carrito">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                 stroke-width="1.7" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
        </header>
        <div class="drawer__body" id="cartBody"></div>
        <footer class="drawer__foot" id="cartFoot"></footer>
      </aside>`;
  }

  function paint() {
    // contador del header
    const n = Cart.count();
    $$(".cart-btn__count").forEach((el) => {
      el.textContent = n;
      el.hidden = n === 0;
    });

    const body = $("#cartBody");
    const foot = $("#cartFoot");
    if (!body || !foot) return;

    const items = Cart.items();
    if (!items.length) {
      body.innerHTML = `
        <div class="empty">
          <h3>Todavía no agregaste nada</h3>
          <p>Mirá las prendas y el calzado que tenemos disponibles.</p>
          <p style="margin-top:1.25rem"><a class="btn btn--primary" href="tienda.html">Ver la tienda</a></p>
        </div>`;
      foot.innerHTML = "";
      return;
    }

    body.innerHTML = items.map((i) => `
      <div class="line" data-key="${esc(i.key)}">
        <img src="${i.img}" alt="" width="74" height="92">
        <div>
          <div class="line__name">${esc(i.nombre)}</div>
          <div class="line__meta">${esc(i.marca)} · Talle ${esc(i.talle)}</div>
          <div class="qty">
            <button class="js-dec" aria-label="Quitar una unidad">−</button>
            <span>${i.qty}</span>
            <button class="js-inc" aria-label="Agregar una unidad">+</button>
          </div>
          <br><button class="line__remove js-del">Eliminar</button>
        </div>
        <div class="line__price">${money(i.precio * i.qty)}</div>
      </div>`).join("");

    const envio = Cart.shipping();
    const falta = SILROS.envioGratisDesde - Cart.subtotal();
    foot.innerHTML = `
      <div class="totals">
        <div class="totals__row"><span>Subtotal</span><span>${money(Cart.subtotal())}</span></div>
        <div class="totals__row"><span>Envío</span>
          <span>${envio === 0 ? "Bonificado" : money(envio)}</span></div>
        ${falta > 0 ? `<div class="totals__row" style="color:var(--wine)">
          <span>Te faltan ${money(falta)} para envío gratis</span><span></span></div>` : ""}
        <div class="totals__row totals__row--grand"><span>Total</span><span>${money(Cart.total())}</span></div>
      </div>
      <a class="btn btn--primary btn--block" href="checkout.html">Finalizar compra</a>
      <p style="text-align:center;margin-top:.75rem">
        <a class="link-more" href="tienda.html">Seguir comprando</a>
      </p>`;
  }

  function openCart() {
    const o = $("#cartOverlay"), d = $("#cartDrawer");
    if (!o || !d) return;
    o.hidden = false; d.hidden = false;
    void d.offsetWidth;                    // ídem: sin esto el drawer aparece sin deslizarse
    o.classList.add("is-open"); d.classList.add("is-open");
    document.body.style.overflow = "hidden";
    $("#cartClose")?.focus();
  }
  function closeCart() {
    const o = $("#cartOverlay"), d = $("#cartDrawer");
    if (!o || !d) return;
    o.classList.remove("is-open"); d.classList.remove("is-open");
    document.body.style.overflow = "";
    setTimeout(() => { o.hidden = true; d.hidden = true; }, 320);
  }

  /* ---------- arranque ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    document.body.insertAdjacentHTML("beforeend", drawerHTML());

    // año del footer + datos dinámicos
    $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
    $$("[data-wa]").forEach((el) => {
      el.href = el.dataset.wa ? waLink(el.dataset.wa) : SILROS.waLinkDirecto;
    });

    // menú móvil
    const burger = $(".burger");
    const nav = $(".nav");
    const cerrarMenu = () => {
      nav?.classList.remove("is-open");
      burger?.setAttribute("aria-expanded", "false");
    };
    burger?.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = nav.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", String(open));
    });
    // se cierra al elegir una sección o al tocar fuera
    nav?.addEventListener("click", (e) => { if (e.target.closest("a")) cerrarMenu(); });
    document.addEventListener("click", (e) => {
      if (nav?.classList.contains("is-open") &&
          !e.target.closest(".nav") && !e.target.closest(".burger")) cerrarMenu();
    });
    window.addEventListener("resize", cerrarMenu);

    // eventos globales delegados
    document.addEventListener("click", (e) => {
      const t = e.target;

      if (t.closest(".cart-btn")) { e.preventDefault(); openCart(); return; }
      if (t.closest("#cartClose") || t.closest("#cartOverlay")) { closeCart(); return; }

      const addBtn = t.closest(".js-add");
      if (addBtn) {
        const card = addBtn.closest("[data-id]");
        const sel = card.querySelector(".js-size");
        const p = findProduct(card.dataset.id);
        Cart.add(card.dataset.id, sel ? sel.value : p.talles[0]);
        openCart();
        return;
      }

      const line = t.closest(".line");
      if (line) {
        const key = line.dataset.key;
        const it = Cart.items().find((i) => i.key === key);
        if (!it) return;
        if (t.closest(".js-inc")) Cart.setQty(key, it.qty + 1);
        if (t.closest(".js-dec")) Cart.setQty(key, it.qty - 1);
        if (t.closest(".js-del")) Cart.remove(key);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { closeCart(); cerrarMenu(); }
    });

    paint();
  });

  /* ---------- API pública ---------- */
  window.SilrosStore = { Cart, money, esc, cardHTML, waLink, waPedido,
                         openCart, closeCart, toast, findProduct, $, $$ };
})();
